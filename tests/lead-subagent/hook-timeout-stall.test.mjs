import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Guards the instruction text for the guard-hook timeout stop and for the order of the full suite
// against review, QA and security Steps.
const root = fileURLToPath(new URL('../..', import.meta.url));
const read = rel => readFileSync(join(root, rel), 'utf8');
const section = (text, head) => {
  const i = text.indexOf(head);
  assert.ok(i >= 0, `section ${head} exists`);
  const rest = text.slice(i + head.length);
  const j = rest.search(/\n## /);
  return j < 0 ? rest : rest.slice(0, j);
};

const HOOK = /guard hook[^\n]{0,200}time[sd]?[ -]?out|time[sd]?[ -]?out[^\n]{0,200}guard hook/i;
const TWO = /\b(2|two) consecutive\b/i;
const ANY = /any tool call/i;
const SUITE = /only when no Step is running/g;
const once = (text, what) => assert.equal((text.match(SUITE) || []).length, 1, `${what}: phrase "only when no Step is running" appears exactly once`);

test('hook timeout: agents/project-manager.md ends STATUS: blocked after 2 consecutive guard-hook timeouts on any tool call, no retry or wait', () => {
  const body = read('agents/project-manager.md');
  const line = body.split('\n').find(l => HOOK.test(l));
  assert.ok(line, 'a rule line names guard hook timeouts');
  assert.match(line, TWO, '2 consecutive');
  assert.match(line, /STATUS: blocked/);
  assert.match(line, /reason/i);
  assert.match(line, /never (retr|wait)|no retr|without (retry|waiting)/i);
  assert.match(line, ANY, 'any tool call, not only Bash and PowerShell');
  assert.doesNotMatch(line, /Bash or PowerShell/);
});

test('hook timeout: pipeline SKILL.md section 2 carries the same rule for any tool call', () => {
  const s2 = section(read('skills/pipeline/SKILL.md'), '## 2. Dispatch a Step');
  const line = s2.split('\n').find(l => HOOK.test(l));
  assert.ok(line, 'section 2 names guard hook timeouts');
  assert.match(line, TWO);
  assert.match(line, /STATUS: blocked/);
  assert.match(line, ANY);
  assert.doesNotMatch(line, /Bash or PowerShell/);
});

const STOP = /skips? the drain/i;
const REASON = /reason:?[^\n]*hook timeouts?[^\n]*Step numbers?[^\n]*running|reason:?[^\n]*Step numbers?[^\n]*running[^\n]*hook timeouts?/i;
const AGAIN = /Stop hook[^\n]{0,160}blocks?[^\n]{0,160}same block[^\n]{0,80}no tool call/i;

test('hook timeout: agents/project-manager.md timeout stop skips the drain rule, reason names the timeouts and running Step numbers, Stop-hook block ends again with no tool call', () => {
  const body = read('agents/project-manager.md');
  assert.match(body, STOP);
  assert.match(body, REASON);
  assert.match(body, AGAIN);
});

test('hook timeout: pipeline SKILL.md section 2 says the same (drain skipped, reason, Stop-hook block)', () => {
  const s2 = section(read('skills/pipeline/SKILL.md'), '## 2. Dispatch a Step');
  assert.match(s2, STOP);
  assert.match(s2, REASON);
  assert.match(s2, AGAIN);
});

test('full suite: pipeline section 6 runs it only when no Step is running, said once', () => {
  const s6 = section(read('skills/pipeline/SKILL.md'), '## 6. Finish');
  const line = s6.split('\n').find(l => /full test suite/.test(l));
  assert.ok(line);
  once(line, 'pipeline section 6');
  assert.doesNotMatch(line, /never in parallel|all review, QA and security/i);
});

test('full suite: gates.md ship-check bullet says only when no Step is running, said once', () => {
  const line = read('skills/pipeline/references/gates.md').split('\n').find(l => /full test suite/.test(l));
  assert.ok(line);
  once(line, 'gates.md');
  assert.doesNotMatch(line, /all review, QA and security/i);
});

test('full suite: feature.md wave step 4 uses the one phrase, not "this wave"', () => {
  const l = read('skills/feature/SKILL.md').split('\n').find(l => l.startsWith('4. `aico:code-reviewer`'));
  assert.ok(l);
  assert.match(l, /full suite/);
  once(l, 'feature.md step 4');
  assert.doesNotMatch(l, /this wave/i);
});

test('full suite: lead SKILL.md parallel review line uses the one phrase', () => {
  const l = read('skills/lead/SKILL.md').split('\n').find(l => /code-reviewer ∥ qa ∥ security/.test(l));
  assert.ok(l);
  assert.match(l, /full suite/);
  once(l, 'lead SKILL.md');
});

test('full suite: project-manager agent runs the Ship Gate suite only when no Step is running, said once', () => {
  const body = read('agents/project-manager.md');
  const line = body.split('\n').find(l => /Ship Gate full suite/.test(l));
  assert.ok(line);
  once(line, 'project-manager.md');
  assert.doesNotMatch(line, /never beside|all review, QA and security/i);
});

const ROW = 'tool failed: node-test (not run)';

test('reviewer pre-filter: dispatch.md runs rule-check run to the end before any wave Step, every round', () => {
  const l = read('skills/pipeline/references/dispatch.md').split('\n').find(l => l.startsWith('- **Pre-filter before the reviewers.**'));
  assert.ok(l, 'pre-filter bullet exists');
  assert.match(l, /to the end before (dispatching )?any wave Step/i);
  assert.match(l, /every (Fix )?round/i);
  assert.match(l, /full suite/i, 'names that rule-check run runs the full suite');
});

test('reviewer self-run: rule-check.md Flow item 1 no longer starts the suite inside the wave', () => {
  const flow = section(read('docs/contracts/rule-check.md'), '## Flow (AC22)');
  const l = flow.split('\n').find(l => l.startsWith('1. '));
  assert.ok(l);
  assert.ok(l.includes(ROW), `item 1 names the row "${ROW}"`);
  assert.doesNotMatch(l, /runs the same command itself/i);
});

const NT = 'rule-check.mjs run --no-tests';
const SELF = [
  ['agents/code-reviewer.md', l => l.startsWith('- **Judging diff**')],
  ['agents/security.md', l => l.startsWith('- **Judging diff**')],
  ['agents/senior-engineer.md', l => l.startsWith('- **Judging diff**')]
];

for (const [file, pick] of SELF) {
  test(`reviewer self-run: ${file} judging-diff line falls back to "${NT}", never the full run`, () => {
    const l = read(file).split('\n').find(pick);
    assert.ok(l, 'judging-diff line exists');
    assert.ok(l.includes(NT), `names "${NT}"`);
    assert.match(l, /no full (suite|run)|never the full (suite|run)/i, 'says the full run is not done inside the wave');
    assert.doesNotMatch(l, /or run it\b/i);
    assert.doesNotMatch(l, /runs the same command itself/i);
  });
}

test('reviewer self-run: rule-check.md Flow item 1 names run --no-tests as the self-run and says it skips node-test', () => {
  const flow = section(read('docs/contracts/rule-check.md'), '## Flow (AC22)');
  const l = flow.split('\n').find(l => l.startsWith('1. '));
  assert.ok(l);
  assert.ok(l.includes('run --no-tests'), 'item 1 names run --no-tests');
  assert.match(l, /skips? `?node-test`?|without `?node-test`?/i);
  assert.doesNotMatch(l, /runs the same command itself/i);
  assert.doesNotMatch(l, /or run it\b/i);
});

test('reviewer self-run: the contract lists --no-tests as a flag of run', () => {
  const body = read('docs/contracts/rule-check.md');
  assert.match(body, /`--no-tests`/);
  assert.match(body, /node-test skipped \(--no-tests\)/);
});

test('reviewer self-run: agents/code-reviewer.md judging-diff line gives the not-run row instead of running rule-check', () => {
  const l = read('agents/code-reviewer.md').split('\n').find(l => l.startsWith('- **Judging diff**'));
  assert.ok(l);
  assert.ok(l.includes(ROW), `names the row "${ROW}"`);
  assert.doesNotMatch(l, /or run it\b/i);
});

// Reviewer self-run (no-tests mode): judging-diff row and Fix-round base wording
for (const [file, pick] of SELF) {
  test(`reviewer self-run: ${file} judging-diff line reports "${ROW}"`, () => {
    const l = read(file).split('\n').find(pick);
    assert.ok(l, 'judging-diff line exists');
    assert.ok(l.includes(ROW), `names the row "${ROW}"`);
  });
}

test('reviewer self-run: code-reviewer.md --no-tests form names the Fix base in a Fix round', () => {
  const l = read('agents/code-reviewer.md').split('\n').find(l => l.startsWith('- **Judging diff**'));
  assert.ok(l);
  assert.ok(l.includes('run --no-tests --base <Base commit> (<Fix base> in a Fix round)'), '--no-tests form carries the Fix-round base');
});

test('reviewer self-run: Fix-round judging diff never names a plain rule-check run', () => {
  const cr = read('agents/code-reviewer.md').split('\n').find(l => l.startsWith('- **Fix base:**'));
  const dp = read('docs/contracts/dispatch-prompt.md').split('\n').find(l => l.startsWith('- `Fix base:`'));
  for (const [name, l] of [['code-reviewer.md', cr], ['dispatch-prompt.md', dp]]) {
    assert.ok(l, `${name} Fix base line exists`);
    assert.doesNotMatch(l, /`rule-check run --base <Fix base>/, `${name}: no plain "rule-check run --base <Fix base>"`);
    assert.match(l, /--no-tests/, `${name}: Fix-round diff uses the --no-tests form`);
  }
});
