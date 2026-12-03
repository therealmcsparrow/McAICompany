// Code-reviewer effort floor (contract: docs/contracts/aico-settings.md v4.1).
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { resolveSettings } from './settings.mjs';

const here = import.meta.dirname;
const script = path.join(here, 'settings.mjs');
const RM = { recursive: true, force: true, maxRetries: 5, retryDelay: 100 };
const tmps = [];
after(() => { for (const d of tmps) fs.rmSync(d, RM); });

const PROTECTED = ['architect', 'code-reviewer', 'fresh-reviewer', 'pentester', 'security', 'vuln-scanner'];
const AGENTS = {
  architect: { model: 'opus', effort: 'high', name: 'Ava' },
  'code-reviewer': { model: 'opus', effort: 'medium', name: 'Rex' },
  qa: { model: 'sonnet', effort: 'low', name: 'Quinn' },
  security: { model: 'opus', effort: 'xhigh', name: 'Sam' },
};
const agentFile = (role, { model, effort }) => ['---', `name: ${role}`, `description: The ${role}.`, 'tools: Read', `model: ${model}`, `effort: ${effort}`, '---', `# ${role}`, ''].join('\n');

function sandbox(t, { reviewerEffort } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'settings-floor-'));
  tmps.push(root);
  const home = path.join(root, 'home');
  const cwd = path.join(root, 'repo');
  const pluginRoot = path.join(root, 'plugin');
  fs.mkdirSync(home);
  fs.mkdirSync(path.join(cwd, '.company'), { recursive: true });
  fs.mkdirSync(path.join(pluginRoot, 'agents'), { recursive: true });
  fs.mkdirSync(path.join(pluginRoot, 'company'));
  fs.mkdirSync(path.join(pluginRoot, 'skills', 'lead', 'references'), { recursive: true });
  fs.copyFileSync(path.join(here, '..', 'skills', 'lead', 'references', 'project-template.md'), path.join(pluginRoot, 'skills', 'lead', 'references', 'project-template.md'));
  const agents = { ...AGENTS, 'code-reviewer': { ...AGENTS['code-reviewer'], ...(reviewerEffort ? { effort: reviewerEffort } : {}) } };
  const names = {};
  for (const [role, a] of Object.entries(agents)) {
    fs.writeFileSync(path.join(pluginRoot, 'agents', `${role}.md`), agentFile(role, a));
    names[role] = a.name;
  }
  fs.writeFileSync(path.join(pluginRoot, 'company', 'names.json'), JSON.stringify(names));
  const floorFile = path.join(pluginRoot, 'company', 'model-floor.json');
  fs.writeFileSync(floorFile, JSON.stringify({ v: 1, release: '0.16.0', floor: Object.fromEntries(Object.entries(agents).map(([r, a]) => [r, a.model])), protected: PROTECTED }));
  const ctx = { home, cwd, pluginRoot };
  return {
    ...ctx,
    ctx,
    floorFile,
    user: (roles) => fs.writeFileSync(path.join(home, 'config.json'), JSON.stringify({ aico_settings: { version: 1, roles } })),
    project: (roles) => fs.writeFileSync(path.join(cwd, '.company', 'settings.json'), JSON.stringify({ aico_settings: { version: 1, roles } })),
  };
}

const reviewer = (s) => resolveSettings(s.ctx).roles['code-reviewer'];
// A stored low effort is raised in this sandbox; the case under test then replaces the stored value.
function assertRaisesLow(s) {
  s.user({ 'code-reviewer': { effort: 'low' } });
  assert.equal(reviewer(s).effort, 'medium', 'stored low is raised');
}

describe('stored effort below the floor is raised', () => {
  test('a stored low effort becomes medium with source floor and a warning', (t) => {
    const s = sandbox(t);
    s.user({ 'code-reviewer': { effort: 'low' } });
    const r = resolveSettings(s.ctx);
    assert.equal(r.roles['code-reviewer'].effort, 'medium');
    assert.equal(r.roles['code-reviewer'].source.effort, 'floor');
    assert.equal(r.roles['code-reviewer'].model, 'opus');
    assert.ok(r.warnings.includes('roles.code-reviewer.effort: low is below the effort floor medium, not applied'), r.warnings.join('|'));
  });

  test('a project value of low is raised the same way', (t) => {
    const s = sandbox(t);
    s.project({ 'code-reviewer': { effort: 'low' } });
    const e = reviewer(s);
    assert.equal(e.effort, 'medium');
    assert.equal(e.source.effort, 'floor');
  });

  test('a plugin default below the floor is raised too', (t) => {
    const s = sandbox(t, { reviewerEffort: 'low' });
    const e = reviewer(s);
    assert.equal(e.effort, 'medium');
    assert.equal(e.source.effort, 'floor');
  });

  test('a stored sonnet or haiku model is raised to opus and its stored low effort to medium', (t) => {
    for (const model of ['sonnet', 'haiku']) {
      const s = sandbox(t);
      s.user({ 'code-reviewer': { model, effort: 'low' } });
      const e = reviewer(s);
      assert.equal(e.model, 'opus', model);
      assert.equal(e.source.model, 'floor', model);
      assert.equal(e.effort, 'medium', model);
      assert.equal(e.source.effort, 'floor', model);
    }
  });
});

describe('stored effort at or above the floor is kept', () => {
  for (const effort of ['medium', 'high', 'xhigh', 'max']) {
    test(`stored ${effort} is used`, (t) => {
      const s = sandbox(t);
      assertRaisesLow(s);
      s.user({ 'code-reviewer': { effort } });
      const r = resolveSettings(s.ctx);
      assert.equal(r.roles['code-reviewer'].effort, effort);
      assert.equal(r.roles['code-reviewer'].source.effort, 'user');
      assert.ok(!r.warnings.some((w) => w.includes('effort floor')), r.warnings.join('|'));
    });
  }

  test('no stored value gives the plugin default medium', (t) => {
    const s = sandbox(t);
    assertRaisesLow(s);
    fs.rmSync(path.join(s.home, 'config.json'));
    const e = reviewer(s);
    assert.equal(e.effort, 'medium');
    assert.equal(e.source.effort, 'plugin');
  });

  test('opus with high stored stays opus and high', (t) => {
    const s = sandbox(t);
    assertRaisesLow(s);
    s.user({ 'code-reviewer': { model: 'opus', effort: 'high' } });
    const e = reviewer(s);
    assert.deepEqual([e.model, e.effort], ['opus', 'high']);
  });

  test('the floor is not lifted by an unlocked entry', (t) => {
    const s = sandbox(t);
    fs.writeFileSync(path.join(s.home, 'config.json'), JSON.stringify({ aico_settings: { version: 1, roles: { 'code-reviewer': { effort: 'low' } }, unlocked: ['ship_gate'] } }));
    assert.equal(reviewer(s).effort, 'medium');
  });
});

describe('only the code-reviewer has an effort floor', () => {
  test('other Roles keep a stored or default effort below medium', (t) => {
    const s = sandbox(t);
    s.user({ architect: { effort: 'low' }, 'code-reviewer': { effort: 'low' } });
    const r = resolveSettings(s.ctx);
    assert.equal(r.roles['code-reviewer'].effort, 'medium');
    assert.equal(r.roles.architect.effort, 'low');
    assert.equal(r.roles.architect.source.effort, 'user');
    assert.equal(r.roles.qa.effort, 'low');
    assert.equal(r.roles.qa.source.effort, 'plugin');
    const floorWarnings = r.warnings.filter((w) => w.includes('effort floor'));
    assert.deepEqual(floorWarnings.filter((w) => !w.startsWith('roles.code-reviewer.')), [], floorWarnings.join('|'));
  });
});

// The effort a stored low gives in a sandbox whose floor file is gone.
function sandboxLowHigh(t) {
  const s = sandbox(t);
  s.user({ 'code-reviewer': { effort: 'low' } });
  fs.rmSync(s.floorFile);
  return reviewer(s).effort;
}

describe('floor file unreadable fails closed', () => {
  const breakers = {
    missing: (s) => fs.rmSync(s.floorFile),
    garbage: (s) => fs.writeFileSync(s.floorFile, 'not json'),
    'extra key': (s) => fs.writeFileSync(s.floorFile, JSON.stringify({ v: 1, release: '0.16.0', floor: { 'code-reviewer': 'opus' }, protected: PROTECTED, more: 1 })),
    'wrong protected list': (s) => fs.writeFileSync(s.floorFile, JSON.stringify({ v: 1, release: '0.16.0', floor: { 'code-reviewer': 'opus', architect: 'opus', qa: 'sonnet', security: 'opus' }, protected: ['qa'] })),
  };
  for (const [name, breakIt] of Object.entries(breakers)) {
    test(`${name}: the code-reviewer runs opus and high`, (t) => {
      const s = sandbox(t);
      breakIt(s);
      const e = reviewer(s);
      assert.equal(e.model, 'opus');
      assert.equal(e.effort, 'high');
    });
  }

  test('a stored low effort is also high when the file is unreadable', (t) => {
    const s = sandbox(t);
    s.user({ 'code-reviewer': { effort: 'low' } });
    fs.rmSync(s.floorFile);
    assert.equal(reviewer(s).effort, 'high');
  });

  test('a stored xhigh stays above the fail-closed floor', (t) => {
    const s = sandbox(t);
    s.user({ 'code-reviewer': { effort: 'xhigh' } });
    fs.rmSync(s.floorFile);
    assert.equal(sandboxLowHigh(t), 'high');
    assert.equal(reviewer(s).effort, 'xhigh');
  });

  test('no other Role changes effort when the file is unreadable', (t) => {
    const good = sandbox(t);
    const bad = sandbox(t);
    fs.rmSync(bad.floorFile);
    assert.equal(reviewer(bad).effort, 'high');
    const a = resolveSettings(good.ctx).roles;
    const b = resolveSettings(bad.ctx).roles;
    for (const role of ['architect', 'qa', 'security']) assert.equal(b[role].effort, a[role].effort, role);
  });
});

describe('the CLI get and the shipped plugin', () => {
  test('get prints the raised effort and source floor', (t) => {
    const s = sandbox(t);
    s.user({ 'code-reviewer': { effort: 'low' } });
    const r = spawnSync(process.execPath, [script, 'get'], { cwd: s.cwd, encoding: 'utf8', env: { ...process.env, MCSPARROW_HOME: s.home, CLAUDE_PLUGIN_ROOT: s.pluginRoot } });
    const roles = JSON.parse(r.stdout).roles;
    assert.equal(roles['code-reviewer'].effort, 'medium');
    assert.equal(roles['code-reviewer'].source.effort, 'floor');
  });

  test('the shipped code-reviewer defaults to opus with medium effort', (t) => {
    const s = sandbox(t);
    const r = resolveSettings({ home: s.home, cwd: s.cwd });
    const e = r.roles['code-reviewer'];
    assert.deepEqual([e.model, e.effort, e.source.effort], ['opus', 'medium', 'plugin']);
    assert.equal(e.protected, true);
  });

  test('the code-reviewer agent frontmatter says effort medium and model opus', () => {
    const text = fs.readFileSync(path.join(here, '..', 'agents', 'code-reviewer.md'), 'utf8');
    const front = /^---\n([\s\S]*?)\n---/.exec(text)[1];
    assert.match(front, /^effort: medium$/m);
    assert.match(front, /^model: opus$/m);
  });

  test('company/model-floor.json keeps its four keys and the agent default is medium', () => {
    assert.match(fs.readFileSync(path.join(here, '..', 'agents', 'code-reviewer.md'), 'utf8'), /^effort: medium$/m);
    const data = JSON.parse(fs.readFileSync(path.join(here, '..', 'company', 'model-floor.json'), 'utf8'));
    assert.deepEqual(Object.keys(data).sort(), ['floor', 'protected', 'release', 'v']);
    assert.equal(data.floor['code-reviewer'], 'opus');
  });
});
