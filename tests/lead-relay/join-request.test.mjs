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

function openWith(fx, content, kind = 'ask') {
  const file = path.join(fx.root, '.company', 'work', SLUG, 'join-form.json');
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

// ---- round 1: R-5 plain read, R-2 isolation, request file location, kind, Join path, two join forms -----------------------
const RUN_STATE = path.join(REPO, 'scripts', 'run-state.mjs');
const GATE_QS = [{ q: 'Ship it?', header: 'Ship', multi: false, options: [{ label: 'Approve', description: 'ok', result: 'passed' }, { label: 'Stop', description: 'no', result: 'stopped' }] }];

function addRun(fx, id) {
  const dir = path.join(fx.root, '.company', 'work', id, '01-feature');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(fx.root, '.company', 'work', id, '00-project.md'), 'Other project\n');
  fs.writeFileSync(path.join(dir, 'run-state.jsonl'), `${JSON.stringify({ v: 1, at: iso(Date.now() - 60000), ev: 'start' })}\n`);
  return { slug: `${id}/01-feature`, dir };
}

function openAt(fx, slug, rel, content, kind = 'ask') {
  const file = path.join(fx.root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content));
  return relay(fx, ['open', slug, kind, file]);
}

function snapshot(dir) {
  const out = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else out[path.relative(dir, p)] = fs.readFileSync(p).toString('base64');
    }
  };
  walk(dir);
  return out;
}

describe('round 1 (R-5): plain read never prints the Request', () => {
  test('plain read of a request form prints a summary line and no Request byte', () => {
    const fx = fixture();
    const MARK = 'PLAIN-READ-MARK-7731';
    const request = `${MARK} line one\nline two ${MARK}`;
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, { questions: qs, request });
    assert.equal(o.code, 0, o.out + o.err);
    relay(fx, ['answer'], post(qs, 'Start new'));
    const r = relay(fx, ['read', SLUG, o.id]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.ok(!r.out.includes(MARK) && !r.err.includes(MARK), 'no Request text in plain read');
    const sha = /"request":"request \((\d+) chars, sha256:([0-9a-f]{8})\)"/.exec(r.out);
    assert.ok(sha, `summary line present: ${r.out}`);
    assert.equal(Number(sha[1]), request.length);
  });

  test('plain read of an array-form form prints "request":null', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openWith(fx, qs);
    relay(fx, ['answer'], post(qs, 'Start new'));
    const r = relay(fx, ['read', SLUG, o.id]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /"request":null/);
  });
});

describe('round 1 (R-2): open writes only the named run', () => {
  test('a request open next to a running gate:ship form and a running Step touches neither run', () => {
    const fx = fixture();
    const B = addRun(fx, 'P20261203.000010');
    const B2 = addRun(fx, 'P20261203.000011');
    const g = openAt(fx, B.slug, 'gate-q.json', GATE_QS, 'gate:ship');
    assert.equal(g.code, 0, g.out + g.err);
    fs.appendFileSync(path.join(B2.dir, 'run-state.jsonl'), `${JSON.stringify({ v: 1, at: iso(Date.now() - 30000), ev: 'sub', role: 'backend-engineer', id: 'abcdef012345', phase: 'start' })}\n`);
    fs.writeFileSync(path.join(B2.dir, 'lead-handoff-1.md'), 'handoff of B2\n');
    const beforeB = snapshot(B.dir);
    const beforeB2 = snapshot(B2.dir);
    const r = openAt(fx, SLUG, `.company/work/${SLUG}/join-form.json`, { questions: joinQs(START_JOIN), request: REQUEST });
    assert.equal(r.code, 0, r.out + r.err);
    assert.ok(!/refused/.test(r.out + r.err), 'not refused by the other runs');
    assert.deepEqual(snapshot(B.dir), beforeB, 'run B unchanged');
    assert.deepEqual(snapshot(B2.dir), beforeB2, 'run B2 unchanged');
  });
});

describe('round 1 (R-2): the request file must sit inside the run', () => {
  const MARK = 'OUTSIDE-REQ-MARK-4410';
  const obj = () => ({ questions: joinQs(START_JOIN), request: `${MARK} text` });

  test('a request file at the repo root is refused', () => {
    const fx = fixture();
    const r = openAt(fx, SLUG, 'join-form.json', obj());
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out + r.err, /refused: request file outside the run/);
    assert.ok(!(r.out + r.err).includes(MARK));
    assert.equal(fs.existsSync(formsFile(fx)), false, 'forms.jsonl unchanged');
  });

  test('a request file inside another run folder is refused', () => {
    const fx = fixture();
    const B = addRun(fx, 'P20261203.000010');
    const r = openAt(fx, SLUG, `.company/work/${B.slug}/join-form.json`, obj());
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out + r.err, /refused: request file outside the run/);
    assert.ok(!(r.out + r.err).includes(MARK));
    assert.equal(fs.existsSync(formsFile(fx)), false, 'forms.jsonl unchanged');
  });

  test('control: a file without request at the repo root is still accepted', () => {
    const fx = fixture();
    const r = openAt(fx, SLUG, 'join-form.json', { questions: joinQs(START_JOIN) });
    assert.equal(r.code, 0, r.out + r.err);
  });
});

describe('round 1: request is for ask forms only', () => {
  test('request with kind gate:ship is refused, nothing written', () => {
    const fx = fixture();
    const r = openAt(fx, SLUG, `.company/work/${SLUG}/gate-form.json`, { questions: GATE_QS, request: 'GATE-REQ-MARK' }, 'gate:ship');
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out + r.err, /refused: request is for ask forms only/);
    assert.ok(!(r.out + r.err).includes('GATE-REQ-MARK'));
    assert.equal(fs.existsSync(formsFile(fx)), false);
  });

  test('request with kind idea is refused, nothing written', () => {
    const fx = fixture();
    const r = openAt(fx, SLUG, `.company/work/${SLUG}/idea-form.json`, { questions: joinQs(START_JOIN), request: 'IDEA-REQ-MARK' }, 'idea');
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out + r.err, /refused: request is for ask forms only/);
    assert.ok(!(r.out + r.err).includes('IDEA-REQ-MARK'));
    assert.equal(fs.existsSync(formsFile(fx)), false);
  });
});

describe('round 1 (AC5 Join path): the Request survives ending the setup run', () => {
  test('after answer and run-state end abort, read --json returns answer and Request byte for byte', () => {
    const fx = fixture();
    const qs = joinQs(START_JOIN);
    const o = openAt(fx, SLUG, `.company/work/${SLUG}/join-form.json`, { questions: qs, request: REQUEST });
    assert.equal(o.code, 0, o.out + o.err);
    const id = /^form: (f\d\d)$/m.exec(o.out)?.[1];
    assert.ok(id);
    relay(fx, ['answer'], post(qs, `Join ${ID}`));
    const e = spawnSync(process.execPath, [RUN_STATE, 'end', SLUG, 'abort'], { cwd: fx.root, env, encoding: 'utf8', timeout: 20000 });
    assert.equal(e.status, 0, (e.stdout ?? '') + (e.stderr ?? ''));
    const r = readJson(fx, id);
    assert.equal(r.form.request, REQUEST);
    assert.equal(Buffer.from(r.form.request).equals(Buffer.from(REQUEST)), true);
    assert.deepEqual(r.answer.answers, [{ labels: [`Join ${ID}`], other: null }]);
  });
});

describe('round 1: two sessions each hold a join form', () => {
  test('two runs with join forms whose question names its own slug both open', () => {
    const fx = fixture();
    const C = addRun(fx, 'P20261203.000012');
    const form = (slug) => ({ questions: [{ q: `Start a new project or join one? (setup ${slug})`, header: 'Project', multi: false, options: START_JOIN.map(opt) }], request: REQUEST });
    const a = openAt(fx, SLUG, `.company/work/${SLUG}/join-form.json`, form(SLUG));
    assert.equal(a.code, 0, a.out + a.err);
    const c = openAt(fx, C.slug, `.company/work/${C.slug}/join-form.json`, form(C.slug));
    assert.equal(c.code, 0, c.out + c.err);
  });
});

// ---- round 2 (R-7): the setup run takes a `run-state projects` slot ------------------------------------------------------
describe('round 2 (R-7): the Join pick survives the setup run taking a projects slot', () => {
  const JOIN = fs.readFileSync(path.join(REPO, 'skills', 'pipeline', 'references', 'join-project.md'), 'utf8');
  const flat = JOIN.replace(/\s+/g, ' ');
  const pickSection = () => {
    const i = flat.indexOf('## What each pick does');
    const j = flat.indexOf('## AFK');
    assert.ok(i >= 0 && j > i, 'the pick section exists');
    return flat.slice(i, j);
  };

  test('characterization: 3 active projects plus the setup run list only 3, and the oldest pick drops out', () => {
    const fx = fixture(); // fixture() is the setup run, started now = newest
    const ids = ['P20261203.000003', 'P20261203.000004', 'P20261203.000005'];
    const at = (mins) => iso(Date.now() - mins * 60000);
    ids.forEach((id, k) => {
      const dir = path.join(fx.root, '.company', 'work', id, '01-feature');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(fx.root, '.company', 'work', id, '00-project.md'), 'Other\n');
      fs.writeFileSync(path.join(dir, 'run-state.jsonl'), `${JSON.stringify({ v: 1, at: at(10 + k * 10), ev: 'start' })}\n`);
    });
    const r = spawnSync(process.execPath, [RUN_STATE, 'projects', '--json'], { cwd: fx.root, env, encoding: 'utf8', timeout: 20000 });
    assert.equal(r.status, 0, (r.stdout ?? '') + (r.stderr ?? ''));
    const listed = JSON.parse(r.stdout).projects.map((p) => p.id);
    assert.equal(listed.length, 3, 'capped at 3');
    assert.ok(listed.includes(ID), 'the setup run is listed');
    assert.ok(!listed.includes(ids[2]), 'the oldest of the 3 picks is no longer listed: a fresh re-check loses it');
  });

  test('(a) join-project.md validates the Join pick against the form list or with the setup run excluded', () => {
    const s = pickSection();
    const againstFormList = /(against|in) the list the form was built from|form'?s? (own )?list|list (that )?the form (was built|offered)/i.test(s);
    const excludesSetup = /(ignor\w+|exclud\w+|without|except|skip\w*)[^.]{0,60}setup run'?s? (own )?(ID|ProjectID)|setup run'?s? (own )?(ID|ProjectID)[^.]{0,60}(ignored|excluded|skipped)/i.test(s);
    assert.ok(againstFormList || excludesSetup, 'Join pick check names the form list or excludes the setup run own ID');
  });

  test('(b) a pick missing from a fresh list never silently becomes Start new', () => {
    const s = pickSection();
    const silentOverride = /no longer listed,? treat it as Start new and note `join: start new \(project gone\)`\.?(?! [^.]*(tell|ask|show|report|inform|tells)[^.]*CEO)/i;
    const tellsCeo = /(tell|ask|show|report|inform|notify|tells|asks|shows|reports|informs|notifies)[^.]{0,80}(the )?CEO[^.]{0,120}(gone|no longer|not (listed|active)|start new)|(CEO|form)[^.]{0,80}(is told|are told|sees|asked again|re-?ask)/i;
    if (/no longer listed|project gone|not listed/i.test(s)) {
      assert.ok(tellsCeo.test(s) && !(silentOverride.test(s) && !tellsCeo.test(s)), 'a missing pick is told to the CEO, never a silent switch to Start new');
    }
  });

  test('(b2) the Start new fallback is only described together with telling the CEO', () => {
    const s = pickSection();
    const mentionsFallback = /treat it as Start new/i.test(s);
    if (mentionsFallback) assert.match(s, /\b(tell|tells|told|ask|asks|show|shows|inform|informs)\b[^.]*\bCEO\b|\bCEO\b[^.]*\b(is told|sees|is asked)\b/i, 'the fallback says the CEO is told');
  });
});

// ---- round 3 (R-7): the draft-input Join route ends the setup run first, and a Join pick with no printed line is told ----
describe('round 3 (R-7): draft-input Join route', () => {
  const flat = fs.readFileSync(path.join(REPO, 'skills', 'pipeline', 'references', 'join-project.md'), 'utf8').replace(/\s+/g, ' ');
  const bullet = () => {
    const i = flat.indexOf('- Join: apply');
    const j = flat.indexOf('- Start new: continue');
    assert.ok(i >= 0 && j > i, 'the Join bullet exists');
    return flat.slice(i, j);
  };
  const draftPart = () => {
    const s = bullet();
    const k = s.indexOf('draft-input');
    assert.ok(k >= 0, 'the Join bullet names the draft-input route');
    return s.slice(s.lastIndexOf('A Playbook whose folder'));
  };

  test('the draft-input route runs `run-state end <setup slug> abort` before `draft-input arg`', () => {
    const s = draftPart();
    const end = s.search(/run-state end '<setup slug>' abort/);
    const arg = s.search(/draft-input arg/);
    assert.ok(end >= 0, 'the route ends the setup run');
    assert.ok(arg >= 0, 'the route names draft-input arg');
    assert.ok(end < arg, 'the setup run is ended before draft-input arg');
  });

  test('a Join pick that yields no printed project line is told to the CEO as a new project', () => {
    const s = bullet();
    assert.match(s, /no `?project:`? line[^.]*\b(tell|tells|told)\b[^.]*CEO|\b(tell|tells|told)\b[^.]*CEO[^.]*no `?project:`? line/i);
  });

  test('a pick missing from the form list (free-text Other) is Start new and told to the CEO', () => {
    const s = bullet();
    assert.match(s, /(Other|free-text|not (one )?of the (form|offered))[^.]*\b(Start new|new project)\b[^.]*\bCEO\b|(Other|free-text)[^.]*\bCEO\b[^.]*\b(Start new|new)\b/i);
  });
});
