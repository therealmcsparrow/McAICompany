// Text checks for the Fix-round code-reviewer: Fix base, fix range and effort by tier
// (contracts: dispatch-prompt v6.1, aico-settings v4.1). Fixed repo paths only.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r/g, '');
const DISPATCH = 'skills/pipeline/references/dispatch.md';
const FIX_ROUNDS = 'skills/pipeline/references/fix-rounds.md';
const REVIEWER = 'agents/code-reviewer.md';
const REVIEW = 'skills/review/SKILL.md';

// Paragraphs and list items: blocks separated by a blank line, with each "- " item on its own.
const blocks = (text) => text.split(/\n\s*\n|\n(?=- |\d+\. )/).map((b) => b.trim()).filter(Boolean);
const withAll = (text, ...res) => blocks(text).filter((b) => res.every((re) => re.test(b)));

describe('dispatch.md: the Fix base line and its recording', () => {
  const text = read(DISPATCH);

  test('the prompt template has Fix base directly after Base commit, code-reviewer at round 1 or more only', () => {
    const lines = text.split('\n');
    const i = lines.findIndex((l) => l.startsWith('Base commit:'));
    assert.ok(i >= 0);
    assert.match(lines[i + 1], /^Fix base: .*full object id/);
    assert.match(lines[i + 1], /code-reviewer/);
    assert.match(lines[i + 1], /round 1 or more|Round: 1 or more|round >= ?1|round ≥ ?1/i);
    assert.match(lines[i + 2], /^Round:/);
  });

  test('the Lead records the review head right before each code-reviewer dispatch with lead-handover reviewed', () => {
    const hits = withAll(text, /lead-handover reviewed/, /<round>|round/i, /code-reviewer/);
    assert.ok(hits.length >= 1, 'a block names the reviewed command, the round and the code-reviewer');
    assert.match(hits[0], /rev-parse --verify --end-of-options HEAD\^\{commit\}|--no-replace-objects/);
  });

  test('the Fix base is the reviewed id of the newest earlier round, from the own-session reviewed call, never from Role output', () => {
    const hits = withAll(text, /Fix base/, /lead-handover reviewed/, /highest round|newest earlier|round below/i);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /own `?lead-handover reviewed/i);
    assert.match(hits.join('\n'), /never[^.]*(Role|Handoff)/i);
  });

  test('R-8: no Fix base text in dispatch.md, template line included, names lead-handover read as the source', () => {
    const lines = text.split('\n').filter((l) => /Fix base/.test(l));
    assert.ok(lines.length >= 2, 'template line and Fix base paragraph');
    for (const l of lines) {
      assert.doesNotMatch(l, /lead-handover read|from `?read`?\b/, l.slice(0, 80));
    }
    const tpl = text.split('\n').find((l) => l.startsWith('Fix base:'));
    assert.match(tpl, /lead-handover reviewed/, 'template names the own-session reviewed call');
  });

  test('Review depth runs with --since <Fix base> for a Fix-round code-reviewer', () => {
    const hits = withAll(text, /review-depth/, /--since/, /Fix base/);
    assert.ok(hits.length >= 1);
    assert.match(hits[0], /--since <Fix base>/);
    assert.match(hits[0], /--risk <Risk tier>/);
  });

  test('a fix-range-unavailable result falls back to the round-0 depth command and a whole-run review', () => {
    const hits = withAll(text, /fix range unavailable/);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /Fix base/);
    assert.match(hits.join('\n'), /whole run|round-0|round 0/i);
  });

  test('round 0, every other Role and a merged code-reviewer+qa Step get no Fix base', () => {
    const hits = withAll(text, /Fix base/, /\bqa\b/, /security/);
    assert.ok(hits.length >= 1, 'a block says qa and security are unchanged');
    assert.match(hits.join('\n'), /unchanged|never|not sent|no `?Fix base/i);
    assert.match(text, /round 0/i);
    assert.match(withAll(text, /Fix base/, /merge/i).join('\n'), /merge/i);
  });

  test('the pre-filter and step-split review take the Fix base as base when it is sent', () => {
    const hits = withAll(text, /Fix base/, /rule-check run/);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /step-split review/);
  });

  test('a Fix-round code-reviewer gets its own previous Handoffs as input', () => {
    const hits = withAll(text, /Fix base|Fix-round code-reviewer|Fix round/, /previous (round|Handoff)|own Handoff/i, /code-reviewer/);
    assert.ok(hits.length >= 1);
  });
});

describe('dispatch.md: code-reviewer model and effort by tier', () => {
  const text = read(DISPATCH);

  test('the code-reviewer always gets model and effort on the Agent call and a Settings line', () => {
    const hits = withAll(text, /code-reviewer/, /always/i, /Settings:/);
    assert.ok(hits.length >= 1);
  });

  test('tier high is exactly opus and high, also over a stored xhigh or max', () => {
    const hits = withAll(text, /code-reviewer/, /model=opus effort=high/, /xhigh/, /max/);
    assert.ok(hits.length >= 1);
    assert.match(hits[0], /high/);
  });

  test('tier low and medium use opus and the resolved effort, medium with no get JSON, high when the floor file is unreadable', () => {
    const hits = withAll(text, /code-reviewer/, /low/, /medium/, /unreadable/);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /resolved/i);
    assert.match(hits.join('\n'), /model-floor\.json/);
  });
});

describe('fix-rounds.md: the re-dispatch of the code-reviewer', () => {
  const text = read(FIX_ROUNDS);

  test('a re-dispatched code-reviewer reviews the fix range from the recorded Fix base', () => {
    const hits = withAll(text, /code-reviewer/, /Fix base/, /fix range/i);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /reviewed/);
  });

  test('qa and security are re-dispatched as before', () => {
    const hits = withAll(text, /Fix base/, /\bqa\b/, /security/);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /unchanged|as before|no `?Fix base/i);
  });

  test('a broken or missing range means a whole-run re-review', () => {
    assert.match(text, /fix range unavailable/);
  });
});

describe('agents/code-reviewer.md: the Fix-round rules', () => {
  const text = read(REVIEWER);

  test('frontmatter keeps opus and drops effort to medium', () => {
    const front = /^---\n([\s\S]*?)\n---/.exec(text)[1];
    assert.match(front, /^model: opus$/m);
    assert.match(front, /^effort: medium$/m);
    assert.doesNotMatch(front, /^effort: (high|xhigh|max)$/m);
  });

  test('with a Fix base the judging diff is the Judging diff form with --base <Fix base>, never a plain run', () => {
    const hits = withAll(text, /Fix base/, /Judging diff/, /--base <Fix base>/, /run --no-tests/, /never a plain `run`/);
    assert.ok(hits.length >= 1);
  });

  test('every previous Blocking R- row is closed or kept by ID, listed in closes and open', () => {
    const hits = withAll(text, /Fix base/, /R-/, /closes:/, /open:/);
    assert.ok(hits.length >= 1);
  });

  test('a new row cites only a line inside the fix range', () => {
    const hits = withAll(text, /Fix base/, /fix range/i, /new (row|finding)/i);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /only/i);
  });

  test('round 0 and a missing or invalid Fix base keep the whole-run judging diff', () => {
    const hits = withAll(text, /Fix base/, /Round: 0|round 0/i);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /Base commit/);
  });
});

describe('skills/review/SKILL.md: the Fix-round review', () => {
  const text = read(REVIEW);

  test('the fix range and Fix base replace the whole-run diff, with open rows closed or kept by ID', () => {
    assert.match(text, /Fix base/);
    assert.ok(withAll(text, /Fix base/, /R-/, /closes:/, /open:/).length >= 1);
  });

  test('new rows cite fix-range lines only; a broken caller outside the range is named in a row that cites the range line', () => {
    const hits = withAll(text, /Fix base/, /fix range/i, /caller/i);
    assert.ok(hits.length >= 1);
  });
});

describe('qa and security keep their prompts', () => {
  test('neither agent file mentions a Fix base', () => {
    for (const rel of ['agents/qa.md', 'agents/security.md']) {
      assert.doesNotMatch(read(rel), /Fix base/, rel);
    }
    assert.match(read(REVIEWER), /Fix base/);
  });

  test('the Fix base line is not in the dispatch template of any other Role', () => {
    const lines = read(DISPATCH).split('\n').filter((l) => /^Fix base:/.test(l));
    assert.equal(lines.length, 1);
    assert.match(lines[0], /code-reviewer/);
  });
});

// Fix round 1 (reviewer R-1, security R-1): Fix base only from this session's own reviewed call.
describe('Fix round 1: refused reviewed set and own-session Fix base', () => {
  const RESUME = 'skills/pipeline/references/lead-resume.md';
  const HANDOVER = 'skills/pipeline/references/lead-handover.md';

  test('dispatch.md routes refused: reviewed set to no Fix base for the rest of the session', () => {
    const hits = withAll(read(DISPATCH), /refused: reviewed set/, /Fix base/);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /rest of the session|for the session|remaining (rounds|session)/i);
    assert.match(hits.join('\n'), /no `?Fix base/i);
  });

  test('dispatch.md says the Fix base comes only from the session\'s own reviewed call', () => {
    const hits = withAll(read(DISPATCH), /Fix base/, /reviewed/, /session's own|own session's|own-session|this session's|own `?lead-handover reviewed|own reviewed call/i);
    assert.ok(hits.length >= 1);
    assert.match(hits.join('\n'), /only/i);
  });

  for (const [name, rel] of [['fix-rounds.md', FIX_ROUNDS], ['lead-resume.md', RESUME]]) {
    test(`${name} says the same: own-session reviewed call only, refused: reviewed set means none`, () => {
      const t = read(rel);
      assert.ok(withAll(t, /Fix base/, /reviewed/, /session's own|own session's|own-session|this session's|own `?lead-handover reviewed|own reviewed call/i).length >= 1, 'own-session rule');
      assert.ok(withAll(t, /refused: reviewed set/).length >= 1, 'refused: reviewed set');
    });
  }

  test('lead-handover.md Step groups names <Fix base> for step-split review, not the Base commit alone', () => {
    const t = read(HANDOVER);
    const group = /## Step groups([\s\S]*?)(?=\n## )/.exec(t)[1];
    const review = group.split('\n').find((l) => /step-split review/.test(l));
    assert.ok(review, 'review line');
    assert.match(review, /<Fix base>/);
    assert.doesNotMatch(review, /with the Base commit and no `--risk`/);
  });

  test('lead-handover.md after a hand-over gives the resumed Lead the Fix base rule', () => {
    const t = read(HANDOVER);
    const sec = /## Every run after a hand-over([\s\S]*?)(?=\n## )/.exec(t)[1];
    assert.match(sec, /Fix base/);
    assert.match(sec, /reviewed/);
  });
});
