// QA-first text tests for the low feature route (P20261203.000001-T4; covers T5, T6).
// ACs: AC7 triage, AC8 lead, AC9 text side, AC10 docs. Contracts: aico-settings v4, tier-sets, run-state.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');
const step = (text, n) => {
  const m = text.match(new RegExp(String.raw`^${n}\. [\s\S]*?(?=^\d+\. |(?![\s\S]))`, 'm'));
  assert.ok(m, `step ${n} found`);
  return m[0];
};

describe('AC7 triage skill', () => {
  const t = read('skills/triage/SKILL.md');
  test('route feature low for XS or S', () => {
    assert.match(t, /route feature/);
    assert.match(t, /XS\|S|XS or S/);
  });
  test('form line names the skipped Roles', () => {
    assert.ok(t.includes('short path: skips security, architect and Senior Engineer'));
  });
  test('step 3 always adds the feature skip line, no settings condition (R-8)', () => {
    const s3 = step(t, 3);
    const clause = s3.slice(s3.indexOf('for a `route feature`'), s3.indexOf('**→ Brief Gate**'));
    assert.ok(clause.length > 0, 'route feature clause found');
    assert.match(clause, /always add "short path: skips security, architect and Senior Engineer/);
    assert.doesNotMatch(clause, /pipeline\.short_path|gates\.brief|only when|else name the full route/);
  });
  test('issue is run for a feature too', () => {
    assert.match(t, /triage issue[\s\S]{0,400}feature|feature[\s\S]{0,400}triage issue/);
    assert.match(t, /`aico:feature` checks it|feature[^.]*checks it/);
  });
  test('draft has a builder plan Step, no architect', () => {
    assert.match(t, /builder plan/i);
  });
});

describe('AC7 tier-path step 4: no second Short path form', () => {
  const tp = read('skills/pipeline/references/tier-path.md');
  const s4 = () => step(tp, 4);
  test('no Short path form', () => {
    assert.doesNotMatch(s4(), /Short path \(Recommended\)/);
    assert.doesNotMatch(s4(), /ask one form/);
  });
  test('intake-and-ship Forms lists no step 4 short path form (R-5)', () => {
    assert.doesNotMatch(read('skills/feature/references/intake-and-ship.md'), /step 4 short path|Short path \(Recommended\)/);
  });
  test('<c> is short only via trusted route feature and gates.brief ask', () => {
    assert.match(s4(), /route feature/);
    assert.match(s4(), /gates\.brief/);
    assert.match(s4(), /exactly `ask`/);
  });
  test('step 2 trusts a route feature check for low', () => {
    const s2 = step(tp, 2);
    assert.match(s2, /route feature/);
    assert.match(s2, /triage check '<nonce>' --route feature/);
    assert.doesNotMatch(s2, /feature, route direct\)/);
  });
});

describe('AC9 tier-path steps 7 and 8', () => {
  const tp = read('skills/pipeline/references/tier-path.md');
  test('step 7: no Senior Engineer entry in set means no Senior Engineer Step', () => {
    const s7 = step(tp, 7);
    assert.match(s7, /senior-engineer-map/);
    assert.match(s7, /senior-engineer-research/);
    assert.match(s7, /no Senior Engineer Step/i);
  });
  test('step 8: architect and senior-engineer-map added later', () => {
    const s8 = step(tp, 8);
    assert.match(s8, /architect/);
    assert.match(s8, /senior-engineer-map/);
    assert.match(s8, /design review/i);
    assert.match(s8, /sync '<slug>' --plan/);
  });
});

describe('AC9 feature skill', () => {
  const f = read('skills/feature/SKILL.md');
  test('builder plan branch at low', () => {
    assert.match(f, /builder plan|plan-only/i);
    assert.match(f, /aico:planning/);
  });
  test('sync --plan before the first build task', () => {
    assert.match(f, /sync[^\n]*--plan[^\n]*|--plan/);
    assert.match(f, /before the first build/i);
  });
  test('names the low feature route', () => {
    assert.match(f, /route feature/);
  });
});

describe('AC8 lead skill', () => {
  const l = read('skills/lead/SKILL.md');
  const s1 = l.slice(l.indexOf('## 1. Classify'), l.indexOf('## 2. Pick Roles'));
  test('section 1 reads pipeline.auto_triage', () => {
    assert.match(s1, /settings\.mjs" get pipeline\.auto_triage|get pipeline\.auto_triage/);
  });
  test('exact on starts aico:triage first, else as today', () => {
    assert.match(s1, /exactly `on`/);
    assert.match(s1, /aico:triage/);
    assert.match(s1, /otherwise|else|as today/i);
  });
});

describe('AC10 docs', () => {
  for (const rel of ['documentation/commands/triage.md', 'documentation/commands/feature.md']) {
    test(`${rel} names low feature route and auto_triage`, () => {
      const d = read(rel);
      assert.match(d, /route feature|low[- ]risk feature|short path/i);
      assert.match(d, /auto[_ ]triage/i);
    });
  }
  test('settings.md names pipeline.auto_triage and Auto triage', () => {
    const d = read('documentation/commands/settings.md');
    assert.ok(d.includes('pipeline.auto_triage'));
    assert.ok(d.includes('Auto triage'));
  });
  test('risk-tier.md names the low feature route and auto_triage', () => {
    const d = read('documentation/concepts/risk-tier.md');
    assert.match(d, /route feature|low[- ]risk feature|feature[^.]*low/i);
    assert.ok(d.includes('pipeline.auto_triage'));
  });
  test('triage.md names the skip and XS or S', () => {
    const d = read('documentation/commands/triage.md');
    assert.match(d, /XS or S|XS\|S|XS and S/);
  });
  test('CHANGELOG Unreleased has an entry', () => {
    const c = read('CHANGELOG.md');
    const un = c.slice(c.indexOf('## [Unreleased]'), c.indexOf('## [0.48.0]'));
    assert.match(un, /auto[_ ]triage/i);
    assert.match(un, /low[^\n]*feature|feature[^\n]*low/i);
  });
});
