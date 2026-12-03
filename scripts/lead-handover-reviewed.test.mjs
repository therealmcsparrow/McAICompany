// lead-handover `reviewed <slug> <round> <id>`: the review head kept per round (contract: docs/contracts/lead-handoff.md v3.2).
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from './lead-handover.mjs';

const RM = { recursive: true, force: true, maxRetries: 5, retryDelay: 100 };
const tmps = [];
after(() => { for (const d of tmps) fs.rmSync(d, RM); });

const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
const H1 = 'ab'.repeat(20);
const H2 = 'cd'.repeat(20);
const H3 = 'ef'.repeat(32);

// One product root per test with a run that has a run-state record; nothing reads the real home.
function fixture(slug = 'demo-run') {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'lead-reviewed-'));
  tmps.push(base);
  const root = path.join(base, 'product');
  const dir = path.join(root, '.company', 'work', slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'run-state.jsonl'), `${JSON.stringify({ v: 1, at: iso(Date.now() - 60000), ev: 'start' })}\n`);
  return { root, dir, slug, file: path.join(dir, 'lead-handover.jsonl') };
}
const reviewed = (fx, ...args) => main(['reviewed', fx.slug, ...args], fx.root, {});
const read = (fx) => main(['read', fx.slug], fx.root, {});
const records = (fx) => fs.readFileSync(fx.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const tail = (out) => out.trimEnd().split('\n');

describe('reviewed records the head per round', () => {
  test('writes one event with the keys in order and prints recorded', () => {
    const fx = fixture();
    const r = reviewed(fx, '0', H1);
    assert.equal(r.code, 0, r.out);
    assert.equal(r.out, 'recorded\n');
    const [e] = records(fx);
    assert.deepEqual(Object.keys(e), ['v', 'n', 'at', 'ev', 'round', 'head']);
    assert.equal(e.v, 1);
    assert.equal(e.n, 1);
    assert.equal(e.ev, 'reviewed');
    assert.equal(e.round, 0);
    assert.equal(e.head, H1);
    assert.match(e.at, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  });

  test('accepts rounds 0, 1 and 99 and a 64 character id', () => {
    const fx = fixture();
    for (const [round, id] of [['0', H1], ['1', H2], ['99', H3]]) assert.equal(reviewed(fx, round, id).code, 0, round);
    assert.deepEqual(records(fx).map((e) => [e.round, e.head]), [[0, H1], [1, H2], [99, H3]]);
  });

  test('the same round and id again prints recorded and writes nothing', () => {
    const fx = fixture();
    reviewed(fx, '1', H1);
    const before = fs.readFileSync(fx.file, 'utf8');
    const again = reviewed(fx, '1', H1);
    assert.equal(again.code, 0);
    assert.equal(again.out, 'recorded\n');
    assert.equal(fs.readFileSync(fx.file, 'utf8'), before);
  });

  test('the same round with another id is refused and writes nothing', () => {
    const fx = fixture();
    reviewed(fx, '2', H1);
    const before = fs.readFileSync(fx.file, 'utf8');
    const r = reviewed(fx, '2', H2);
    assert.equal(r.code, 3);
    assert.match(r.out, /^refused: reviewed set/);
    assert.equal(fs.readFileSync(fx.file, 'utf8'), before);
  });

  test('it shares the numbered record with the other events', () => {
    const fx = fixture();
    assert.equal(main(['base', fx.slug, H1], fx.root, {}).code, 0);
    reviewed(fx, '0', H2);
    assert.deepEqual(records(fx).map((e) => [e.n, e.ev]), [[1, 'base'], [2, 'reviewed']]);
  });
});

describe('reviewed refuses hostile arguments and appends nothing', () => {
  const BAD_ROUNDS = ['-1', '01', '00', '100', '1.5', 'abc', '', ' 1', '1 ', '1e1', '0x1', '+1', '１', '9'.repeat(30), '1\n', '__proto__'];
  for (const bad of BAD_ROUNDS) {
    test(`round ${JSON.stringify(bad)} is refused`, () => {
      const fx = fixture();
      assert.equal(reviewed(fx, '0', H1).code, 0);
      fs.rmSync(fx.file);
      const r = reviewed(fx, bad, H1);
      assert.equal(r.code, 3, r.out);
      assert.match(r.out, /^refused: (bad round|argument is not accepted)/);
      assert.ok(!fs.existsSync(fx.file), 'nothing appended');
      assert.ok(!/__proto__/.test(r.out), 'the argument is not echoed');
    });
  }
  test('a bad round names bad round', () => {
    const fx = fixture();
    assert.match(reviewed(fx, '100', H1).out, /^refused: bad round/);
  });

  const BAD_IDS = ['abc1234', 'AB'.repeat(20), '0'.repeat(40), '0'.repeat(64), 'ab'.repeat(21), `${'ab'.repeat(20)}g`, 'ab'.repeat(30), '', 'HEAD', `-${'a'.repeat(39)}`, `${H1}\n`, `${H1} `];
  for (const bad of BAD_IDS) {
    test(`id ${JSON.stringify(bad).slice(0, 50)} is refused`, () => {
      const fx = fixture();
      const r = reviewed(fx, '1', bad);
      assert.equal(r.code, 3, r.out);
      // contract lead-handoff: any control character (Cc/Cf/Zl/Zp) is refused as "argument is not accepted"
      const want = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(bad) ? /^refused: argument is not accepted/ : /^refused: bad base/;
      assert.match(r.out, want);
      assert.ok(!fs.existsSync(fx.file), 'nothing appended');
    });
  }

  test('a bad round is judged before the id', () => {
    const fx = fixture();
    assert.match(reviewed(fx, 'x', 'bad').out, /^refused: bad round/);
  });

  test('missing arguments are a usage refusal', () => {
    const fx = fixture();
    assert.equal(reviewed(fx, '0', H1).code, 0);
    fs.rmSync(fx.file);
    assert.equal(main(['reviewed', fx.slug], fx.root, {}).code, 3);
    assert.equal(main(['reviewed', fx.slug, '1'], fx.root, {}).code, 3);
    assert.equal(main(['reviewed'], fx.root, {}).code, 3);
    assert.equal(main(['reviewed', fx.slug, '1', H1, 'extra'], fx.root, {}).code, 3);
    assert.ok(!fs.existsSync(fx.file));
  });

  test('a control character in an argument is not accepted', () => {
    const fx = fixture();
    assert.equal(reviewed(fx, '0', H1).code, 0);
    fs.rmSync(fx.file);
    const r = reviewed(fx, '1', `${H1}\u0000`);
    assert.equal(r.code, 3);
    assert.match(r.out, /^refused: argument is not accepted/);
    assert.ok(!fs.existsSync(fx.file));
  });

  test('a slug that is missing, traversing or only a short form is refused like base', () => {
    const fx = fixture('P20261202.000002/01-feature');
    for (const slug of ['missing-run', '../x', 'P20261202.000002', '01-feature', '']) {
      const r = main(['reviewed', slug, '1', H1], fx.root, {});
      assert.equal(r.code, 3, slug);
    }
    assert.ok(!fs.existsSync(fx.file));
    assert.equal(main(['reviewed', fx.slug, '1', H1], fx.root, {}).code, 0, 'the full slug is accepted');
  });
});

describe('read lists the reviewed heads last', () => {
  test('with none recorded the last line is reviewed none', () => {
    const fx = fixture();
    const lines = tail(read(fx).out);
    assert.equal(lines[lines.length - 1], 'reviewed none');
    assert.match(lines[lines.length - 2], /^lead session /);
  });

  test('one line per reviewed event in ascending round order', () => {
    const fx = fixture();
    reviewed(fx, '3', H3);
    reviewed(fx, '0', H1);
    reviewed(fx, '1', H2);
    const lines = tail(read(fx).out);
    assert.deepEqual(lines.slice(-3), [`reviewed 0 ${H1}`, `reviewed 1 ${H2}`, `reviewed 3 ${H3}`]);
    assert.ok(!lines.includes('reviewed none'));
    assert.match(lines[lines.length - 4], /^lead session /);
  });

  test('every earlier line keeps its position and text', () => {
    const fx = fixture();
    const before = tail(read(fx).out);
    reviewed(fx, '0', H1);
    const after = tail(read(fx).out);
    assert.deepEqual(after.slice(0, before.length - 1), before.slice(0, -1));
    assert.equal(after[after.length - 1], `reviewed 0 ${H1}`);
  });

  test('a reviewed head never comes from anything but the record', () => {
    const fx = fixture();
    fs.writeFileSync(path.join(fx.dir, '03-code-reviewer.md'), `---\nstep: 03\nreviewed: 1 ${H2}\n---\n`);
    assert.equal(tail(read(fx).out).pop(), 'reviewed none');
  });
});

describe('a broken reviewed record fails loud', () => {
  const line = (n, extra) => `${JSON.stringify({ v: 1, n, at: '2026-12-02T10:00:00Z', ev: 'reviewed', ...extra })}\n`;
  const cases = [
    ['round above 99', line(1, { round: 100, head: H1 })],
    ['negative round', line(1, { round: -1, head: H1 })],
    ['string round', line(1, { round: '1', head: H1 })],
    ['all zero head', line(1, { round: 1, head: '0'.repeat(40) })],
    ['short head', line(1, { round: 1, head: 'abc1234' })],
    ['extra key', line(1, { round: 1, head: H1, note: 'x' })],
    ['missing head', line(1, { round: 1 })],
    ['two ids for one round', line(1, { round: 1, head: H1 }) + line(2, { round: 1, head: H2 })],
  ];
  for (const [name, text] of cases) {
    test(`${name} makes read exit 1`, () => {
      const fx = fixture();
      fs.writeFileSync(fx.file, line(1, { round: 1, head: H1 }));
      assert.equal(read(fx).code, 0, 'a valid record reads');
      fs.writeFileSync(fx.file, text);
      const r = read(fx);
      assert.equal(r.code, 1, r.out);
      assert.match(r.out, /broken record/);
    });
  }

  test('a valid hand-written record is read back', () => {
    const fx = fixture();
    fs.writeFileSync(fx.file, line(1, { round: 2, head: H1 }) + line(2, { round: 0, head: H2 }));
    assert.deepEqual(tail(read(fx).out).slice(-2), [`reviewed 0 ${H2}`, `reviewed 2 ${H1}`]);
  });
});
