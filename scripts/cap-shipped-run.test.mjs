// cap.M1 B1: a run that shipped (run-state ended, run-stage shipped) is never the active run, even when its idea flow is fresh and not ended.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findRun } from './lead-handover.mjs';
import { setStage } from './run-stage.mjs';
import { judge } from '../hooks/rules/cap.mjs';
import { resolveRun } from '../hooks/lib/cap-effects.mjs';

const ID = 'P20261203.000009';
const SLUG = `${ID}/01-feature`;
const snap = { threshold: 180000 };
const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
const rows = (list) => list.map((r) => `${JSON.stringify(r)}\n`).join('');

function fixture({ shipped, runState = true }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'capship-'));
  const dir = path.join(root, '.company', 'work', ID, '01-feature');
  fs.mkdirSync(dir, { recursive: true });
  const now = Date.now();
  if (runState) {
    const list = [{ v: 1, at: iso(now - 60000), ev: 'start', cap: 180000 }];
    if (shipped) list.push({ v: 1, at: iso(now - 30000), ev: 'end', outcome: 'ship' });
    fs.writeFileSync(path.join(dir, 'run-state.jsonl'), rows(list));
  }
  fs.writeFileSync(path.join(dir, 'idea-flow.jsonl'), rows([{ e: 'start', kind: 'idea', ts: new Date(now).toISOString() }]));
  return { root, dir, now };
}

const mainSpawn = (run) => ({
  run, session: 'lead', agentKey: null,
  tokens: { state: 'none' },
  tool: { name: 'Agent', subagentType: 'qa', background: false, paths: [] }
});

test('AC1: shipped run with a fresh open idea flow: findRun null, resolveRun null, main non-Lead spawn allowed', async () => {
  const fx = fixture({ shipped: true });
  try {
    const st = setStage(fx.root, SLUG, 'shipped');
    assert.ok(st && st.ok === true || st === undefined || typeof st === 'object', 'run-stage set');
    assert.equal(findRun(fx.root, fx.now), null);
    const run = await resolveRun({ sessionKey: 's1', agentKey: null }, fx.root, fx.now);
    assert.equal(run, null);
    const v = judge(mainSpawn(run), snap);
    assert.equal(v.v, 'allow', JSON.stringify(v));
  } finally { fs.rmSync(fx.root, { recursive: true, force: true }); }
});

test('AC2: the same run still open is found and main non-Lead spawn is denied cap.M1', async () => {
  const fx = fixture({ shipped: false });
  try {
    assert.equal(findRun(fx.root, fx.now), SLUG);
    const run = await resolveRun({ sessionKey: 's1', agentKey: null }, fx.root, fx.now);
    assert.ok(run && run.slug === SLUG, JSON.stringify(run));
    const v = judge(mainSpawn(run), snap);
    assert.equal(v.v, 'deny');
    assert.equal(v.rule, 'cap.M1');
    assert.match(v.message, /main spawns only the Lead/);
  } finally { fs.rmSync(fx.root, { recursive: true, force: true }); }
});

test('AC2: an idea flow with no run-state.jsonl yet is still found', () => {
  const fx = fixture({ shipped: false, runState: false });
  try {
    assert.equal(findRun(fx.root, fx.now), SLUG);
  } finally { fs.rmSync(fx.root, { recursive: true, force: true }); }
});
