// Tests for lead-relay v1.3: the `open` questions file may be an object { questions, request }; `read --json` returns the
// request byte for byte next to the recorded answer, and the request never reaches the STATUS block, `result` output or the
// resume prompt line.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { leadStop } from '../../scripts/lead-relay.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(here, '..', '..');
const SCRIPT = path.join(REPO, 'scripts', 'lead-relay.mjs');
const ID = 'P20261203.000009';
const SLUG = `${ID}/01-feature`;
const REQUEST = 'Build a "login" page\nwith  two spaces,\ttab, back\\slash and unicode é中😀\n\nlast line without end';

const tmps = [];
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'joinreq-home-'));
tmps.push(home);
const env = { ...process.env, MCSPARROW_HOME: path.join(home, '.mcsparrow'), HOME: home, USERPROFILE: home };
delete env.AICO_GUARDS;
after(() => { for (const d of tmps) fs.rmSync(d, { recursive: true, force: true }); });

const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'joinreq-'));
  tmps.push(root);
  const dir = path.join(root, '.company', 'work', ID, '01-feature');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(root, '.company', 'work', ID, '00-project.md'), 'Demo project\n');
  fs.writeFileSync(path.join(dir, 'run-state.jsonl'), `${JSON.stringify({ v: 1, at: iso(Date.now() - 60000), ev: 'start' })}\n`);
  return { root, dir };
}

function relay(fx, args, input) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: fx.root, env, input, encoding: 'utf8', timeout: 20000 });
  return { code: r.status, out: r.stdout ?? '', err: r.stderr ?? '' };
}

const opt = (label) => ({ label, description: `${label} desc` });
const joinQs = (labels) => [{ q: 'Start a new project or join one?', header: 'Project', multi: false, options: labels.map(opt) }];
const START_JOIN = [`Start new`, `Join ${ID}`];

let seq = 0;
function openWith(fx, content, kind = 'ask') {
  const file = path.join(fx.root, `q-${seq++}.json`);
  fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
  const r = relay(fx, ['open', SLUG, kind, file]);
  return { ...r, id: /^form: (f\d\d)$/m.exec(r.out)?.[1] ?? null };
}

const post = (questions, value) => JSON.stringify({
  hook_event_name: 'PostToolUse',
  tool_name: 'AskUserQuestion',
  tool_input: { questions: questions.map((q) => ({ question: q.q, header: q.header, multiSelect: q.multi, options: q.options })) },
  tool_response: { answers: { [questions[0].q]: value } },
});

function readJson(fx, id) {
  const r = relay(fx, ['read', SLUG, id, '--json']);
  assert.equal(r.code, 0, r.out + r.err);
  const [formLine, ansLine] = r.out.split('\n');
  return { raw: r.out, form: JSON.parse(formLine), answer: JSON.parse(ansLine.replace(/^answer: /, '')) };
}

const formsFile = (fx) => path.join(fx.dir, 'forms.jsonl');

describe('hostile Request values are refused and leave nothing behind', () => {
  const bad = {
    'over 8000 characters': 'x'.repeat(8001),
    'a NUL byte': 'before\u0000after SECRET-REQ-NUL',
    'a number': 42,
    'an object': { a: 'SECRET-REQ-OBJ' },
    'an array': ['SECRET-REQ-ARR'],
    'empty': '',
  };
  for (const [name, request] of Object.entries(bad)) {
    test(`request that is ${name}`, () => {
      const ok = openWith(fixture(), { questions: joinQs(START_JOIN), request: 'a fine request' });
      assert.equal(ok.code, 0, `a valid object form is accepted: ${ok.out}${ok.err}`);
      const fx = fixture();
      const r = openWith(fx, { questions: joinQs(START_JOIN), request });
      const all = r.out + r.err;
      assert.equal(r.code, 1, all);
      assert.match(all, /^refused: /);
      assert.doesNotMatch(all, /1-4 questions/, 'refused for the Request, not the shape');
      assert.ok(!all.includes('SECRET-REQ'), 'the refusal never echoes the Request');
      assert.ok(!all.includes('xxxxxxxx'), 'the refusal never echoes the Request');
      assert.equal(fs.existsSync(formsFile(fx)), false, 'no form row written');
    });
  }

  test('request of exactly 8000 characters is accepted', () => {
    const fx = fixture();
    const request = 'y'.repeat(8000);
    const qs = joinQs(START_JOIN);
    const r = openWith(fx, { questions: qs, request });
    assert.equal(r.code, 0, r.out + r.err);
    relay(fx, ['answer'], post(qs, 'Start new'));
    assert.equal(readJson(fx, r.id).form.request, request);
  });

  test('an unknown key next to questions is refused', () => {
    const fx = fixture();
    const ok = openWith(fixture(), { questions: joinQs(START_JOIN), request: 'ok' });
    assert.equal(ok.code, 0, ok.out + ok.err);
    const r = openWith(fx, { questions: joinQs(START_JOIN), request: 'ok', extra: 'SECRET-REQ-KEY' });
    assert.equal(r.code, 1, r.out + r.err);
    assert.equal(fs.existsSync(formsFile(fx)), false);
  });
});

describe('the Request survives the join form (AC4, AC5)', () => {
  test('AC4: Start new answer, read --json returns answer and Request byte for byte', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, { questions: qs, request: REQUEST });
    assert.equal(o.code, 0, o.out + o.err);
    assert.ok(o.id);
    const h = relay(fx, ['answer'], post(qs, 'Start new'));
    assert.equal(h.code, 0);
    const r = readJson(fx, o.id);
    assert.equal(r.form.request, REQUEST);
    assert.equal(Buffer.from(r.form.request).equals(Buffer.from(REQUEST)), true);
    assert.deepEqual(r.answer.answers, [{ labels: ['Start new'], other: null }]);
    assert.equal(r.form.questions.length, 1);
  });

  test('AC5: Join <ProjectID> answer, read --json returns answer and Request byte for byte', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, { questions: qs, request: REQUEST });
    assert.equal(o.code, 0, o.out + o.err);
    relay(fx, ['answer'], post(qs, `Join ${ID}`));
    const r = readJson(fx, o.id);
    assert.equal(r.form.request, REQUEST);
    assert.deepEqual(r.answer.answers, [{ labels: [`Join ${ID}`], other: null }]);
  });

  test('read --json without an id returns the latest form with its Request', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, { questions: qs, request: REQUEST });
    relay(fx, ['answer'], post(qs, 'Start new'));
    const r = relay(fx, ['read', SLUG, '--json']);
    assert.equal(r.code, 0, r.out + r.err);
    assert.equal(JSON.parse(r.out.split('\n')[0]).request, REQUEST);
    assert.equal(JSON.parse(r.out.split('\n')[0]).id, o.id);
  });
});

describe('array form stays valid', () => {
  test('open with a plain array succeeds and read --json gives request null', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, qs);
    assert.equal(o.code, 0, o.out + o.err);
    relay(fx, ['answer'], post(qs, 'Start new'));
    const r = readJson(fx, o.id);
    assert.equal(r.form.request, null);
    assert.deepEqual(r.answer.answers, [{ labels: ['Start new'], other: null }]);
  });

  test('object form without a request key gives request null', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, { questions: qs });
    assert.equal(o.code, 0, o.out + o.err);
    relay(fx, ['answer'], post(qs, 'Start new'));
    assert.equal(readJson(fx, o.id).form.request, null);
  });
});

describe('the Request is never printed outside read --json', () => {
  const MARK = 'REQ-MARKER-5521';
  const request = `${MARK} first line\nsecond line ${MARK}`;

  test('open STATUS block, again and plain read carry no Request text', () => {
    const fx = fixture();
    const o = openWith(fx, { questions: joinQs(START_JOIN), request });
    assert.equal(o.code, 0, o.out + o.err);
    assert.ok(!o.out.includes(MARK), 'STATUS block of open');
    assert.ok(!o.err.includes(MARK));
    const again = relay(fx, ['again', SLUG, o.id]);
    assert.ok(!again.out.includes(MARK), 'again output');
    assert.ok(!again.err.includes(MARK));
  });

  test('result output after the Lead stops carries no Request text', () => {
    const fx = fixture();
    const o = openWith(fx, { questions: joinQs(START_JOIN), request });
    assert.equal(o.code, 0, o.out + o.err);
    const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joinreq-state-'));
    tmps.push(stateDir);
    const base = { agent_type: 'aico:project-manager', agent_id: 'lead-1' };
    leadStop(JSON.stringify({ ...base, hook_event_name: 'SubagentStop', last_assistant_message: o.out }), fx.root, stateDir);
    const r = relay(fx, ['result', SLUG]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /STATUS: needs-ceo/);
    assert.ok(!r.out.includes(MARK), 'result output');
  });
});

describe('the resume prompt line stays free of answer and Request text (AC6)', () => {
  const SHAPE = /^aico resume: <slug> \(<handover\|answer\|retry>\)\. Boot from skills\/pipeline\/references\/lead-resume\.md\.$/;
  for (const rel of ['skills/lead/references/main-loop.md', 'docs/contracts/lead-relay.md']) {
    test(`${rel} defines the resume prompt as the fixed line`, () => {
      const text = fs.readFileSync(path.join(REPO, rel), 'utf8');
      const spans = [...text.matchAll(/`(aico resume: [^`]*)`/g)].map((m) => m[1]);
      const prompt = spans.filter((s) => s.includes('Boot from'));
      assert.ok(prompt.length >= 1, 'a resume prompt line is documented');
      for (const s of prompt) assert.match(s, SHAPE);
      for (const s of spans) assert.ok(!/request|answer text|option text/i.test(s.replace('(<handover|answer|retry>)', '').replace('(answer)', '')), `no payload in: ${s}`);
    });
  }
});
