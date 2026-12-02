// Tests: Lead stop blocks while its Steps still run (bug: handover with background builders open left the Lead in the list).
// A SubagentStop for aico:project-manager with an open sub (start without stop, newer than the 12 h stale cutoff) in its
// run is blocked once with a reason naming: poll the Output paths, run step-close for finished Steps, then end with the STATUS block. No open sub, a stale
// or closed sub, no run or another agent type is not blocked. stop_hook_active true is never blocked (no re-block loop).
// Docs: agents/project-manager.md and skills/pipeline/SKILL.md carry the drain rule line.
// Runs the shipped SubagentStop rules through the real host, so the fix may live in any rule module.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeEnv, startLead, cleanup, REPO } from '../hooks/fixtures/engine/harness.mjs';

after(cleanup);
const SLUG = 'P20261114.000099/01-feature';
const PM = 'aico:project-manager';
const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
const usage = (n) => ({ input_tokens: 10, output_tokens: 5, cache_creation_input_tokens: 0, cache_read_input_tokens: n - 15 });
const urow = (n, side) => ({ type: 'assistant', isSidechain: side, message: { model: 'claude-opus-4-1', usage: usage(n) } });

// The real plugin rules for SubagentStop (all modules and manifests copied), in a throw-away root with an active run.
async function boot({ run = true } = {}) {
  const env = makeEnv();
  for (const dir of ['hooks/rules', 'hooks/manifests']) {
    for (const f of fs.readdirSync(path.join(REPO, dir))) {
      fs.mkdirSync(path.join(env.plugin, dir), { recursive: true });
      fs.copyFileSync(path.join(REPO, dir, f), path.join(env.plugin, dir, f));
    }
  }
  const rows = JSON.parse(fs.readFileSync(path.join(REPO, 'hooks', 'rules.json'), 'utf8')).filter((r) => r.event === 'SubagentStop');
  assert.ok(rows.length >= 1, 'shipped SubagentStop rows exist');
  fs.writeFileSync(path.join(env.plugin, 'hooks', 'rules.json'), JSON.stringify(rows, null, 2));
  env.repin();
  const out = { env, runDir: null };
  if (run) out.runDir = await env.startRun(SLUG);
  startLead(env);
  out.sub = (phase, id, agoMs) => fs.appendFileSync(path.join(out.runDir, 'run-state.jsonl'),
    `${JSON.stringify({ v: 1, at: iso(Date.now() - agoMs), ev: 'sub', role: 'backend-engineer', id, phase })}\n`);
  out.stop = ({ type = PM, agent = 'agent-lead1', active = false } = {}) => {
    const t = env.transcript(`stop-${agent}`, [urow(20000, true)]);
    return env.run(env.event('SubagentStop', { agent_id: agent, agent_type: type, agent_transcript_path: t, stop_hook_active: active }));
  };
  return out;
}
const blocked = (r) => r.json?.decision === 'block';
const quiet = (r, why) => { assert.equal(r.code, 0, r.err); assert.ok(!blocked(r), `expected no block ${why}: ${r.out}`); };
const MIN = 60 * 1000;
const HOUR = 60 * MIN;

describe('Lead SubagentStop drain', () => {
  test('open sub: blocks with a reason naming Output paths, step-close and the STATUS block', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 30 * 1000);
    const r = fx.stop();
    assert.equal(r.code, 0, r.err);
    assert.ok(blocked(r), `expected a block, got: ${r.out} ${r.err}`);
    assert.match(r.json.reason, /Output/);
    assert.match(r.json.reason, /step-close/);
    assert.match(r.json.reason, /STATUS/);
    assert.doesNotMatch(r.json.reason, /hand ?over/i);
    assert.match(r.json.reason, /^aico guard cap\.M2:/);
  });

  test('a drain block has its own rule id and never emits the cap toast', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 30 * 1000);
    const r = fx.stop();
    assert.ok(blocked(r));
    assert.ok(!/context cap/i.test(r.json.systemMessage ?? ''), `cap toast leaked: ${r.json.systemMessage}`);
    const denies = fs.existsSync(fx.env.deniesFile) ? fs.readFileSync(fx.env.deniesFile, 'utf8') : '';
    assert.ok(!denies.includes('"cap.M1"'), 'a drain block must not count as a cap.M1 deny');
    assert.ok(denies.includes('"cap.M2"'), 'the drain block is logged under cap.M2');
  });

  test('open sub with another one closed: still blocks', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 20 * MIN);
    fx.sub('stop', '000000000001', 10 * MIN);
    fx.sub('start', '000000000002', 5 * MIN);
    assert.ok(blocked(fx.stop()));
  });

  test('no subs at all: not blocked', async () => {
    const fx = await boot();
    quiet(fx.stop(), 'no subs');
  });

  test('every sub closed: not blocked', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 5 * MIN);
    fx.sub('stop', '000000000001', 1 * MIN);
    quiet(fx.stop(), 'closed sub');
  });

  test('stale sub (older than the 12 h dashboard cutoff): not blocked', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 13 * HOUR);
    quiet(fx.stop(), 'stale sub');
  });

  test('another agent type with an open sub: not blocked', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 30 * 1000);
    quiet(fx.stop({ type: 'aico:qa', agent: 'agent-a1' }), 'aico:qa');
    quiet(fx.stop({ type: 'aico:backend-engineer', agent: 'agent-a2' }), 'builder');
  });

  test('no active run: not blocked', async () => {
    const fx = await boot({ run: false });
    quiet(fx.stop(), 'no run');
  });

  test('no re-block loop: stop_hook_active true is never blocked, even with subs still open', async () => {
    const fx = await boot();
    fx.sub('start', '000000000001', 30 * 1000);
    assert.ok(blocked(fx.stop()), 'first stop blocks');
    quiet(fx.stop({ active: true }), 'retry with stop_hook_active');
  });
});

describe('drain rule in the docs', () => {
  const RULE = /drain/i;
  for (const rel of ['agents/project-manager.md', 'skills/pipeline/SKILL.md']) {
    test(`${rel} says to drain running Steps before the STATUS block`, () => {
      const text = fs.readFileSync(path.join(REPO, rel), 'utf8');
      const line = text.split('\n').find((l) => RULE.test(l) && /STATUS/.test(l) && /running/i.test(l));
      assert.ok(line, `${rel}: no line with drain + running + STATUS`);
    });
  }
});
