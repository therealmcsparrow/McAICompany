import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Regression: P20261203.000002. Reviews plus a full suite ran in parallel, load made the guard
// hook time out on every Lead Bash/PowerShell call, the Lead never returned a STATUS.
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

test('hook timeout: agents/project-manager.md ends STATUS: blocked after 2 consecutive guard-hook timeouts, no retry or wait', () => {
  const body = read('agents/project-manager.md');
  const line = body.split('\n').find(l => HOOK.test(l));
  assert.ok(line, 'a rule line names guard hook timeouts');
  assert.match(line, TWO, '2 consecutive');
  assert.match(line, /STATUS: blocked/);
  assert.match(line, /reason/i);
  assert.match(line, /never (retr|wait)|no retr|without (retry|waiting)/i);
  assert.match(line, /Bash/);
  assert.match(line, /PowerShell/);
});

test('hook timeout: agent file stays at most 50 lines with the rule', () => {
  const body = read('agents/project-manager.md');
  assert.ok(HOOK.test(body), 'rule present');
  assert.ok(body.trimEnd().split('\n').length <= 50);
});

test('hook timeout: pipeline SKILL.md section 2 carries the same rule', () => {
  const s2 = section(read('skills/pipeline/SKILL.md'), '## 2. Dispatch a Step');
  const line = s2.split('\n').find(l => HOOK.test(l));
  assert.ok(line, 'section 2 names guard hook timeouts');
  assert.match(line, TWO);
  assert.match(line, /STATUS: blocked/);
});

test('full suite: pipeline section 6 runs it only after every review, QA and security Step is closed, never alongside', () => {
  const s6 = section(read('skills/pipeline/SKILL.md'), '## 6. Finish');
  assert.match(s6, /never (in parallel|alongside|beside|while)[^\n]{0,120}(review|QA|security)|not (in parallel|alongside|beside)[^\n]{0,120}(review|QA|security)/i);
  assert.match(s6, /(after|once)[^\n]{0,80}(all|every)[^\n]{0,120}(review|QA|security)[^\n]{0,80}(closed|step-close|done)/i);
});

test('full suite: gates.md ship-check bullet says the suite starts only after all review/QA/security Steps are closed', () => {
  const line = read('skills/pipeline/references/gates.md').split('\n').find(l => /full test suite/.test(l));
  assert.ok(line);
  assert.match(line, /(all|every)[^\n]{0,80}(review|QA|security)[^\n]{0,60}(closed|step-close|done)/i);
});

test('full suite: feature.md wave step 4 forbids a full suite inside the parallel review wave', () => {
  const l = read('skills/feature/SKILL.md').split('\n').find(l => l.startsWith('4. `aico:code-reviewer`'));
  assert.ok(l);
  assert.match(l, /no full suite|never (a |the )?full suite|full suite (never|only after)/i);
});

test('full suite: lead SKILL.md parallel review line forbids a full suite inside the wave', () => {
  const l = read('skills/lead/SKILL.md').split('\n').find(l => /code-reviewer ∥ qa ∥ security/.test(l));
  assert.ok(l);
  assert.match(l, /no full suite|never (a |the )?full suite|full suite (never|only after)/i);
});

test('full suite: project-manager agent runs the Ship Gate suite only after the review wave is closed', () => {
  const body = read('agents/project-manager.md');
  assert.match(body, /full suite[^\n]{0,160}(after|once)[^\n]{0,120}(all|every)[^\n]{0,80}(review|QA)|(after|once)[^\n]{0,120}(all|every)[^\n]{0,80}(review|QA)[^\n]{0,120}full suite/i);
});
