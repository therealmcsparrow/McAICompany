// QA-first tests of P20261203.000001-T1 (the script side of the low feature path).
// Contracts: run-state v3.3 (Feature line, `triage check --route feature`), tier-sets v2.2 (data file rev 4),
// aico-settings v4 (pipeline.auto_triage, Auto triage row). Written against the brief ACs and the Contracts, not the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { run as runState } from './run-state.mjs';
import { main as tierMain } from './tier-set.mjs';
import { resolveSettings, pluginDefaults, writeLayer } from './settings.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const SHIPPED = path.join(REPO, 'company', 'tier-sets.json');
const SETTINGS_CLI = path.join(import.meta.dirname, 'settings.mjs');
const PAGE_FILE = path.join(import.meta.dirname, 'settings-page.html');
const CONTRACT_FILE = path.join(REPO, 'docs', 'contracts', 'aico-settings.md');

const roots = [];
after(() => { for (const r of roots) fs.rmSync(r, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
const tmp = (p) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), p)); roots.push(d); return d; };

// ---------------------------------------------------------------- run-state: triage Feature line (AC1, AC2)
const NOW = Date.parse('2026-12-03T10:00:00Z');
const FEATURE_LINE = '(triage: XS, risk low, feature, route feature)';
const REQ = `add a dark mode toggle ${FEATURE_LINE}`;
let n = 0;
function repo() {
  const root = path.join(tmp('qa-low-feature-'), `r${n++}`);
  fs.mkdirSync(path.join(root, '.company'), { recursive: true });
  return root;
}
const tdir = (root) => path.join(root, '.company', 'triage');
function put(root, text) {
  fs.mkdirSync(tdir(root), { recursive: true });
  fs.writeFileSync(path.join(tdir(root), 'request.txt'), text);
}
const call = (root, args, now = NOW) => runState(['triage', ...args], { root, now });
function issue(root, text = REQ) {
  put(root, text);
  const r = call(root, ['issue']);
  assert.equal(r.code, 0, r.out);
  return JSON.parse(r.out);
}
function check(root, nonce, args = ['--route', 'feature'], text = REQ) {
  put(root, text);
  const r = call(root, ['check', nonce, ...args]);
  assert.equal(r.code, 0, r.out);
  return JSON.parse(r.out);
}

describe('run-state triage Feature line (AC1, AC2)', () => {
  test('AC1: issue of a Feature line prints type feature; check --route feature is trusted once', () => {
    for (const size of ['XS', 'S']) {
      const root = repo();
      const text = `add a toggle (triage: ${size}, risk low, feature, route feature)`;
      const got = issue(root, text);
      assert.match(got.nonce, /^[0-9a-f]{32}$/);
      assert.equal(got.type, 'feature');
      assert.deepEqual(check(root, got.nonce, ['--route', 'feature'], text), { trusted: true, type: 'feature' });
      assert.deepEqual(check(root, got.nonce, ['--route', 'feature'], text), { trusted: false, reason: 'used' });
    }
  });

  test('AC1: size M or L, risk medium or high, another type or route are not recordable; XS and S are', () => {
    const root = repo();
    assert.equal(issue(root, 'x (triage: S, risk low, feature, route feature)').type, 'feature');
    for (const bad of [
      'x (triage: M, risk low, feature, route feature)', 'x (triage: L, risk low, feature, route feature)',
      'x (triage: XS, risk medium, feature, route feature)', 'x (triage: XS, risk high, feature, route feature)',
      'x (triage: XS, risk low, bug, route feature)', 'x (triage: XS, risk low, feature, route fix)',
      'x (triage: XS, risk low, feature, route lead)', 'x (triage: xs, risk low, feature, route feature)'
    ]) {
      put(root, bad);
      const r = call(root, ['issue']);
      assert.equal(r.code, 2, bad);
      assert.match(r.out, /^refused: /, bad);
    }
  });

  test('AC2: a look-alike line gives no triage line, and the record is spent', () => {
    const root = repo();
    const { nonce } = issue(root);
    for (const bad of [
      'x (triage: S, risk low, feature, route feature) tail', 'x(triage: XS, risk low, feature, route feature)',
      'x (triage: M, risk low, feature, route feature)', 'x (triage: XS, risk high, feature, route feature)',
      'x (triage: XS, risk low, feature, route direct)'
    ]) {
      assert.deepEqual(check(root, nonce, ['--route', 'feature'], bad), { trusted: false, reason: 'no triage line' }, bad);
    }
  });

  test('AC2: a spent nonce, an earlier nonce and an expired nonce are not trusted', () => {
    const root = repo();
    const first = issue(root, `first thing ${FEATURE_LINE}`);
    const second = issue(root, `second thing ${FEATURE_LINE}`);
    // the earlier nonce on the later request text: bound to another request
    const early = check(root, first.nonce, ['--route', 'feature'], `second thing ${FEATURE_LINE}`);
    assert.equal(early.trusted, false);
    assert.equal(check(root, second.nonce, ['--route', 'feature'], `second thing ${FEATURE_LINE}`).trusted, true);
    assert.equal(check(root, second.nonce, ['--route', 'feature'], `second thing ${FEATURE_LINE}`).trusted, false, 'spent');
    const stale = issue(root, REQ);
    put(root, REQ);
    const late = runState(['triage', 'check', stale.nonce, '--route', 'feature'], { root, now: NOW + 31 * 60 * 1000 });
    assert.deepEqual(JSON.parse(late.out), { trusted: false, reason: 'expired' });
  });

  test('AC2: v3.2 check without --route feature does not trust a Feature line; the record is spent', () => {
    const root = repo();
    const { nonce } = issue(root);
    assert.deepEqual(check(root, nonce, []), { trusted: false, reason: 'no triage line' });
    assert.deepEqual(check(root, nonce, ['--route', 'feature']), { trusted: false, reason: 'used' });
  });

  test('AC2: --route fix and a direct check do not trust a Feature line either', () => {
    const root = repo();
    const a = issue(root);
    assert.deepEqual(check(root, a.nonce, ['--route', 'fix']), { trusted: false, reason: 'no triage line' });
    const b = issue(root);
    put(root, 'x (triage: XS, risk low, bug, route direct)');
    assert.equal(JSON.parse(call(root, ['check', b.nonce]).out).trusted, false);
  });

  test('AC2: --route feature does not trust a direct or fix line', () => {
    for (const line of ['(triage: XS, risk low, bug, route direct)', '(triage: S, risk low, bug, route fix)']) {
      const root = repo();
      const text = `fix it ${line}`;
      const { nonce } = issue(root, text);
      assert.deepEqual(check(root, nonce, ['--route', 'feature'], text), { trusted: false, reason: 'no triage line' }, line);
    }
  });

  test('--route feature takes exactly two arguments after the nonce', () => {
    const root = repo();
    const { nonce } = issue(root);
    put(root, REQ);
    for (const args of [['--route'], ['--route', 'feature', 'x'], ['--route', 'direct'], ['feature']]) {
      const r = call(root, ['check', nonce, ...args]);
      assert.equal(r.code, 2, args.join(' '));
      assert.match(r.out, /^refused: /);
    }
    // nothing spent by the refusals
    assert.deepEqual(check(root, nonce, ['--route', 'feature']), { trusted: true, type: 'feature' });
  });
});

// ---------------------------------------------------------------- tier-sets: data file rev 4 (AC3, AC4, AC5, AC6, AC9)
const SHA = 'abcdef1234567';
const RESOLVED = `${SHA}${'0'.repeat(27)}`;
const TNOW = Date.UTC(2026, 11, 3, 12, 0, 0);
const BEGIN_LOW = ['--playbook', 'feature', '--triage', 'low', '--short', 'on', '--ceo', 'short'];

// Rev 3 sets, as shipped at the base (1e0a5eb); the medium and high sets must not change (AC6).
const REV3_FEATURE_MEDIUM = ['product-manager', 'prototype', 'design-researcher', 'architect', 'ui-ux-designer', 'brand-artist', 'spikes', 'persona-tester', 'senior-engineer-research', 'senior-engineer-map', 'ruleset-sign-off', 'plan-review', 'builders', 'asset-artists', 'code-reviewer', 'qa', 'security', 'legal', 'hands-on-tester', 'accessibility-tester', 'writer', 'destination-spec', 'localizer', 'devops'];
const REV3_FEATURE_HIGH = ['product-manager', 'prototype', 'design-researcher', 'architect', 'ui-ux-designer', 'brand-artist', 'spikes', 'persona-tester', 'senior-engineer-research', 'senior-engineer-map', 'ruleset-sign-off', 'plan-review', 'builders', 'asset-artists', 'code-reviewer', 'qa', 'security', 'senior-engineer-compliance', 'legal', 'hands-on-tester', 'accessibility-tester', 'writer', 'destination-spec', 'localizer', 'devops'];
const REV3_FEATURE_LOW = ['product-manager', 'prototype', 'design-researcher', 'architect', 'ui-ux-designer', 'brand-artist', 'spikes', 'senior-engineer-map', 'ruleset-sign-off', 'builders', 'asset-artists', 'code-reviewer', 'qa', 'legal', 'accessibility-tester', 'writer', 'destination-spec', 'localizer', 'devops'];
const REV3_FIX = {
  low: ['qa-reproduce', 'owning-engineer', 'code-reviewer', 'qa-rerun', 'devops'],
  medium: ['qa-reproduce', 'owning-engineer', 'code-reviewer', 'qa-rerun', 'security', 'devops'],
  high: ['qa-reproduce', 'owning-engineer', 'code-reviewer', 'qa-rerun', 'security', 'devops']
};
const AC3_LACKS = ['security', 'architect', 'senior-engineer-map', 'senior-engineer-research', 'ruleset-sign-off', 'senior-engineer-compliance'];
const AC3_HOLDS = ['product-manager', 'builders', 'code-reviewer', 'qa', 'legal', 'accessibility-tester', 'destination-spec'];
const DROPPED = ['architect', 'senior-engineer-map', 'ruleset-sign-off'];

const shipped = () => JSON.parse(fs.readFileSync(SHIPPED, 'utf8'));

function tierFixture({ data = shipped(), slug = 'demo' } = {}) {
  const root = tmp('qa-low-tier-');
  const pluginRoot = path.join(root, 'plugin');
  fs.mkdirSync(path.join(pluginRoot, 'company'), { recursive: true });
  fs.writeFileSync(path.join(pluginRoot, 'company', 'tier-sets.json'), typeof data === 'string' ? data : JSON.stringify(data));
  const product = path.join(root, 'product');
  const dir = path.join(product, '.company', 'work', slug);
  fs.mkdirSync(dir, { recursive: true });
  const project = '## Core\n- skills/pipeline: run setup\n- scripts/check.mjs: gate\n\n## Modules\n';
  fs.writeFileSync(path.join(product, '.company', 'project.md'), project);
  const record = path.join(dir, 'tier-path.jsonl');
  const fakeGit = (args) => {
    let i = 0;
    while (i < args.length && (args[i] === '-c' || args[i].startsWith('--no-') || args[i] === '--literal-pathspecs')) i += args[i] === '-c' ? 2 : 1;
    const sub = args.slice(i);
    if (sub[0] === 'rev-parse' && sub[1] === '--show-toplevel') return Buffer.from(`${product}\n`);
    if (sub[0] === 'rev-parse' && sub[1] === '--git-path') return Buffer.from('.git/info/grafts\n');
    if (sub[0] === 'symbolic-ref') return Buffer.from(`refs/heads/aico/${slug}\n`);
    if (sub[0] === 'rev-parse' && sub[1] === '--verify') return Buffer.from(`${RESOLVED}\n`);
    if (sub[0] === 'rev-parse' && sub[1] === '--show-object-format') return Buffer.from('sha1\n');
    if (sub[0] === 'rev-parse' && typeof sub[1] === 'string' && sub[1].startsWith('--disambiguate=')) return Buffer.from(`${RESOLVED}\n`);
    if (sub[0] === 'cat-file' && sub[1] === '-t') return Buffer.from('commit\n');
    if (sub[0] === 'cat-file' && sub[1] === 'blob') return Buffer.from(project);
    return Buffer.alloc(0);
  };
  const run = (...args) => tierMain(args, { now: TNOW, root: product, pluginRoot, git: fakeGit });
  return {
    slug, dir, record, run, dataFile: path.join(pluginRoot, 'company', 'tier-sets.json'),
    lines: () => fs.readFileSync(record, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)),
    begin: (flags = BEGIN_LOW, playbook = null) => run('begin', slug, ...(playbook ? flags : flags), '--base', SHA)
  };
}
const setOf = (lines) => {
  const l = lines.find((x) => x.startsWith('set: '));
  assert.ok(l, lines.join('\n'));
  return l.slice(5).split(', ');
};
const addOf = (lines) => {
  const l = lines.find((x) => x.startsWith('add before ship: '));
  return l ? l.slice('add before ship: '.length).split(', ') : [];
};
const PLAN = (files) => `# Plan\n## Tasks\n### T1 a\n- role: backend-engineer\n- files: ${files}\n- depends-on: none\n- parallel: yes\n`;

describe('tier-sets data file rev 4 (AC3, AC6)', () => {
  test('AC3: the shipped data file is rev 4 and the feature low set is the rev 3 set without the three planning-review entries', () => {
    const d = shipped();
    assert.equal(d.rev, 4);
    assert.deepEqual(d.playbooks.feature.low, REV3_FEATURE_LOW.filter((e) => !DROPPED.includes(e)));
    assert.equal(new Set(d.playbooks.feature.low).size, d.playbooks.feature.low.length, 'no duplicates');
  });

  test('AC3: begin at feature low prints rev 4 and a set that lacks and holds exactly the AC3 lists', () => {
    const f = tierFixture();
    const b = f.begin();
    assert.equal(b.code, 0, b.lines.join('\n'));
    assert.equal(b.lines[0], 'tier-path: feature tier low path short rev 4');
    const set = setOf(b.lines);
    for (const e of AC3_LACKS) assert.ok(!set.includes(e), `lacks ${e}`);
    for (const e of AC3_HOLDS) assert.ok(set.includes(e), `holds ${e}`);
    assert.deepEqual([...set].sort(), REV3_FEATURE_LOW.filter((e) => !DROPPED.includes(e)).sort());
  });

  test('AC3: the skipped-by-tier line names the dropped entries as skipped', () => {
    const f = tierFixture();
    const b = f.begin();
    const skipped = b.lines.find((l) => l.startsWith('skipped by tier: '));
    assert.ok(skipped, b.lines.join('\n'));
    for (const e of ['security', 'senior-engineer-research', 'senior-engineer-compliance', ...DROPPED]) assert.ok(skipped.includes(e), e);
  });

  test('AC6: rev 4, and the feature medium and high sets and every fix set are unchanged from rev 3', () => {
    const d = shipped();
    assert.equal(d.rev, 4);
    assert.deepEqual(d.playbooks.feature.medium, REV3_FEATURE_MEDIUM);
    assert.deepEqual(d.playbooks.feature.high, REV3_FEATURE_HIGH);
    assert.deepEqual(d.playbooks.fix, REV3_FIX);
  });

  test('AC6 / AC2: a feature begun at medium or high still holds security (and architect, Senior Engineer entries)', () => {
    for (const [tier, want] of [['medium', REV3_FEATURE_MEDIUM], ['high', REV3_FEATURE_HIGH]]) {
      const f = tierFixture();
      const b = f.run('begin', f.slug, '--playbook', 'feature', '--triage', tier, '--short', 'on', '--base', SHA);
      assert.equal(b.lines[0], `tier-path: feature tier ${tier} path full rev 4`);
      assert.deepEqual(setOf(b.lines), tier === 'high' ? want : want, tier);
      assert.ok(setOf(b.lines).includes('security'));
    }
  });

  test('AC6: a feature begun without a trusted low (full path, tier low start) keeps the full rev 3 route', () => {
    const f = tierFixture();
    const b = f.run('begin', f.slug, '--playbook', 'feature', '--triage', 'low', '--short', 'off', '--base', SHA);
    assert.equal(b.lines[0], 'tier-path: feature tier low path full rev 4');
    assert.ok(setOf(b.lines).includes('security'));
    assert.ok(setOf(b.lines).includes('architect'));
  });
});

describe('forced-high, trust and plan checks on a low feature (AC4, AC5, AC9)', () => {
  test('AC4: a forced-high plan path raises to high and add before ship lists security and the dropped entries', () => {
    const f = tierFixture();
    assert.equal(f.begin().lines[0], 'tier-path: feature tier low path short rev 4');
    fs.writeFileSync(path.join(f.dir, '02-plan.md'), PLAN('src/auth/login.ts'));
    const r = f.run('sync', f.slug, '--plan', '02-plan.md', '--base', SHA);
    assert.ok(r.lines.includes('check: high: pattern auth src/auth/login.ts'), r.lines.join('\n'));
    assert.deepEqual(f.lines()[1], { v: 1, at: '2026-12-03T12:00:00Z', ev: 'raise', tier: 'high', cause: 'plan' });
    const add = addOf(r.lines);
    for (const e of ['security', ...DROPPED, 'senior-engineer-compliance']) assert.ok(add.includes(e), `add lists ${e}: ${add.join(', ')}`);
  });

  test('AC4: a forced-high diff path raises to high with cause diff and lists security', () => {
    const f2 = tierFixture();
    assert.equal(f2.begin().lines[0], 'tier-path: feature tier low path short rev 4');
    // diff via the fixture's git: replace by running sync --diff with a git that reports a risky path
    const root = path.dirname(path.dirname(path.dirname(f2.dir)));
    const pluginRoot = path.join(path.dirname(root), 'plugin');
    const git = (args) => {
      let i = 0;
      while (i < args.length && (args[i] === '-c' || args[i].startsWith('--no-') || args[i] === '--literal-pathspecs')) i += args[i] === '-c' ? 2 : 1;
      const sub = args.slice(i);
      const base = {
        'rev-parse': () => (sub[1] === '--show-toplevel' ? `${root}\n` : sub[1] === '--git-path' ? '.git/info/grafts\n' : sub[1] === '--show-object-format' ? 'sha1\n' : `${RESOLVED}\n`),
        'symbolic-ref': () => `refs/heads/aico/${f2.slug}\n`,
        'cat-file': () => (sub[1] === '-t' ? 'commit\n' : sub[1] === 'blob' ? fs.readFileSync(path.join(root, '.company', 'project.md'), 'utf8') : ''),
        diff: () => (sub.includes(RESOLVED) ? 'src/payments/charge.ts\0README.md\0' : ''),
      }[sub[0]];
      return Buffer.from(base ? base() : '');
    };
    const r = tierMain(['sync', f2.slug, '--diff', '--base', SHA], { now: TNOW, root, pluginRoot, git });
    assert.ok(r.lines.includes('check: high: pattern payments src/payments/charge.ts'), r.lines.join('\n'));
    assert.equal(f2.lines()[1].tier, 'high');
    assert.equal(f2.lines()[1].cause, 'diff');
    for (const e of ['security', ...DROPPED]) assert.ok(addOf(r.lines).includes(e), e);
  });

  test('AC4: a Role raising the tier (a Step with risk-tier medium) lists security before the Ship Gate', () => {
    const f = tierFixture();
    f.begin();
    fs.writeFileSync(path.join(f.dir, '02-product-manager.md'), '---\nstep: 02\nrole: product-manager\ntask: demo\nstatus: done\nround: 0\nbase-commit: abc1234\nrisk-tier: medium\nacceptance-ids: [AC1]\n---\nBy: Ann (product-manager)\n');
    const r = f.run('sync', f.slug);
    assert.equal(f.lines()[1].cause, 'step');
    const add = addOf(r.lines);
    assert.ok(add.includes('security'), r.lines.join('\n'));
    // a raise adds every recorded skip (contract: sync lists every skip entry, set = the full route)
    for (const e of DROPPED) assert.ok(add.includes(e), `add lists ${e}`);
  });

  test('AC5: a data file refused at begin runs the high route set on the full path (tier stays as triaged), with rev 4 shipped intact', () => {
    assert.equal(shipped().rev, 4);
    const f = tierFixture({ data: '{ not json' });
    const b = f.begin();
    assert.ok(b.lines.some((l) => l.startsWith('tier-sets: refused')), b.lines.join('\n'));
    assert.equal(f.lines()[0].path, 'full');
    assert.ok(setOf(b.lines).includes('security'));
  });

  test('AC5: a data file changed after a short begin raises to high (cause sets) and lists the skipped entries', () => {
    const f = tierFixture();
    const b = f.begin();
    assert.equal(b.lines[0], 'tier-path: feature tier low path short rev 4');
    const d = shipped();
    d.rev = 5;
    fs.writeFileSync(f.dataFile, JSON.stringify(d));
    const r = f.run('sync', f.slug);
    assert.ok(r.lines.includes('tier-sets: changed since begin'), r.lines.join('\n'));
    assert.deepEqual(f.lines()[1], { v: 1, at: '2026-12-03T12:00:00Z', ev: 'raise', tier: 'high', cause: 'sets' });
    const add = addOf(r.lines);
    for (const e of ['security', ...DROPPED]) assert.ok(add.includes(e), e);
  });

  test('AC9: a low run with no architect syncs a plan without files: to plan files unknown, high, security owed', () => {
    const f = tierFixture();
    const b = f.begin();
    assert.ok(!setOf(b.lines).includes('architect'), 'no architect at low');
    fs.writeFileSync(path.join(f.dir, 'plan.md'), '# Plan\n## Tasks\n### T1 a\n- role: backend-engineer\n- depends-on: none\n- parallel: yes\n');
    const r = f.run('sync', f.slug, '--plan', 'plan.md', '--base', SHA);
    assert.ok(r.lines.includes('check: high: plan files unknown'), r.lines.join('\n'));
    assert.equal(f.lines()[1].tier, 'high');
    assert.equal(f.lines()[1].cause, 'plan');
    assert.ok(addOf(r.lines).includes('security'));
  });

  test('AC9: the builder plan name plan.md is accepted by sync --plan, and a clean plan with files stays low', () => {
    const f = tierFixture();
    assert.ok(!setOf(f.begin().lines).includes('architect'));
    fs.writeFileSync(path.join(f.dir, 'plan.md'), PLAN('scripts/lessons.mjs'));
    const r = f.run('sync', f.slug, '--plan', 'plan.md', '--base', SHA);
    assert.equal(r.lines.at(-1), 'check: 1 paths, none forced high');
    assert.equal(f.lines().length, 1);
  });
});

// ---------------------------------------------------------------- settings: pipeline.auto_triage (AC8)
const RM = { recursive: true, force: true, maxRetries: 5, retryDelay: 100 };
function sandbox(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-low-settings-'));
  t.after(() => fs.rmSync(root, RM));
  const home = path.join(root, 'home');
  const cwd = path.join(root, 'repo');
  const pluginRoot = path.join(root, 'plugin');
  fs.mkdirSync(home);
  fs.mkdirSync(path.join(cwd, '.company'), { recursive: true });
  fs.mkdirSync(path.join(pluginRoot, 'agents'), { recursive: true });
  fs.mkdirSync(path.join(pluginRoot, 'company'));
  fs.mkdirSync(path.join(pluginRoot, 'skills', 'lead', 'references'), { recursive: true });
  fs.copyFileSync(path.join(REPO, 'skills', 'lead', 'references', 'project-template.md'), path.join(pluginRoot, 'skills', 'lead', 'references', 'project-template.md'));
  fs.writeFileSync(path.join(pluginRoot, 'agents', 'qa.md'), ['---', 'name: qa', 'description: The qa.', 'tools: Read', 'model: sonnet', 'effort: medium', '---', '# qa', ''].join('\n'));
  fs.writeFileSync(path.join(pluginRoot, 'company', 'names.json'), JSON.stringify({ qa: 'Quinn' }));
  fs.writeFileSync(path.join(pluginRoot, 'company', 'model-floor.json'), JSON.stringify({ v: 1, release: '0.16.0', floor: { qa: 'sonnet' }, protected: ['architect', 'code-reviewer', 'fresh-reviewer', 'pentester', 'security', 'vuln-scanner'] }));
  const config = path.join(home, 'config.json');
  const projectFile = path.join(cwd, '.company', 'settings.json');
  return {
    ctx: { home, cwd, pluginRoot }, config, projectFile,
    user: (layer) => fs.writeFileSync(config, JSON.stringify({ aico_settings: { version: 1, ...layer } })),
    project: (layer) => fs.writeFileSync(projectFile, JSON.stringify({ aico_settings: { version: 1, ...layer } })),
    cli: (...args) => {
      const r = spawnSync(process.execPath, [SETTINGS_CLI, ...args], { cwd, encoding: 'utf8', env: { ...process.env, MCSPARROW_HOME: home } });
      return { code: r.status, out: r.stdout, err: r.stderr };
    }
  };
}

describe('pipeline.auto_triage (aico-settings v4, AC8)', () => {
  test('default is on in resolve, in get and in get pipeline.auto_triage (raw word)', (t) => {
    const s = sandbox(t);
    assert.equal(resolveSettings(s.ctx).pipeline.auto_triage, 'on');
    assert.equal(s.cli('get', 'pipeline.auto_triage').out, 'on\n');
    const got = JSON.parse(s.cli('get').out);
    assert.equal(got.pipeline.auto_triage, 'on');
    assert.ok(Object.hasOwn(got.pipeline, 'auto_triage'));
    assert.equal(pluginDefaults(s.ctx.pluginRoot).pipeline.auto_triage, 'on');
  });

  test('get pipeline.auto_triage prints the raw word for off', (t) => {
    const s = sandbox(t);
    s.user({ pipeline: { auto_triage: 'off' } });
    assert.equal(s.cli('get', 'pipeline.auto_triage').out, 'off\n');
    assert.equal(s.cli('get', 'pipeline.auto_triage').code, 0);
  });

  test('project wins over user per field, either way, and it is not a lock', (t) => {
    const s = sandbox(t);
    s.user({ pipeline: { auto_triage: 'off' } });
    s.project({ pipeline: { auto_triage: 'on' } });
    let r = resolveSettings(s.ctx);
    assert.equal(r.pipeline.auto_triage, 'on');
    assert.deepEqual(r.ignored, []);
    assert.deepEqual(r.unlocked, []);
    s.user({ pipeline: { auto_triage: 'on' } });
    s.project({ pipeline: { auto_triage: 'off' } });
    r = resolveSettings(s.ctx);
    assert.equal(r.pipeline.auto_triage, 'off');
    assert.deepEqual(r.ignored, []);
    s.user({ pipeline: { auto_triage: 'off' } });
    fs.rmSync(s.projectFile);
    assert.equal(resolveSettings(s.ctx).pipeline.auto_triage, 'off');
  });

  test('a fail-closed project layer does not change auto_triage', (t) => {
    const s = sandbox(t);
    s.project({ pipeline: { plan_review: 'ON' } });
    assert.equal(resolveSettings(s.ctx).pipeline.auto_triage, 'on');
    s.user({ pipeline: { auto_triage: 'off' } });
    assert.equal(resolveSettings(s.ctx).pipeline.auto_triage, 'off');
  });

  test('a bad value is refused with the Contract text, never echoing the value, and nothing is written', (t) => {
    const s = sandbox(t);
    for (const bad of ['yes', 'ON', true, 1, null, 'secret-xyz']) {
      assert.throws(() => writeLayer('user', { version: 1, pipeline: { auto_triage: bad } }, s.ctx), (e) => {
        assert.match(e.message, /pipeline\.auto_triage must be on or off/);
        assert.ok(!String(e.message).includes('secret-xyz'));
        return true;
      }, String(bad));
    }
    assert.equal(fs.existsSync(s.config), false);
    writeLayer('user', { version: 1, pipeline: { auto_triage: 'off' } }, s.ctx);
    assert.equal(JSON.parse(fs.readFileSync(s.config, 'utf8')).aico_settings.pipeline.auto_triage, 'off');
  });

  test('the refusal reads "refused: pipeline.auto_triage must be on or off" through the settings server save path rules', async (t) => {
    const { validateLayer } = await import('./settings.mjs');
    const out = validateLayer({ version: 1, pipeline: { auto_triage: 'maybe' } }, new Set(['qa']));
    assert.deepEqual(out, ['pipeline.auto_triage must be on or off']);
    assert.deepEqual(validateLayer({ version: 1, pipeline: { auto_triage: 'on' } }, new Set(['qa'])), []);
    assert.deepEqual(validateLayer({ version: 1, pipeline: { auto_triage: 'off' } }, new Set(['qa'])), []);
  });

  test('a stored bad value falls back one level with one warning and no echo', (t) => {
    const s = sandbox(t);
    for (const bad of ['yes', true, 1, 'ON']) {
      s.user({ pipeline: { auto_triage: 'off' } });
      s.project({ pipeline: { auto_triage: bad } });
      const r = resolveSettings(s.ctx);
      const w = r.warnings.filter((x) => /auto_triage/.test(x));
      assert.equal(w.length, 1, String(bad));
      assert.match(w[0], /pipeline\.auto_triage must be on or off/);
      assert.equal(r.pipeline.auto_triage, 'off', `${bad}: the user level`);
    }
    s.user({ pipeline: { auto_triage: 'yes-please' } });
    fs.rmSync(s.projectFile);
    const r = resolveSettings(s.ctx);
    assert.equal(r.pipeline.auto_triage, 'on', 'plugin default');
    assert.equal(r.warnings.filter((x) => /auto_triage/.test(x)).length, 1);
    assert.ok(!r.warnings.some((x) => x.includes('yes-please')));
  });

  test('a v4.0 file without auto_triage resolves as before plus auto_triage on', (t) => {
    const s = sandbox(t);
    s.user({ pipeline: { fix_rounds: 3, short_path: 'off' } });
    const r = resolveSettings(s.ctx);
    assert.equal(r.pipeline.fix_rounds, 3);
    assert.equal(r.pipeline.short_path, 'off');
    assert.equal(r.pipeline.auto_triage, 'on');
    assert.deepEqual(r.warnings, []);
  });

  test('get pipeline lists auto_triage right after short_path', (t) => {
    const s = sandbox(t);
    const keys = Object.keys(JSON.parse(s.cli('get').out).pipeline);
    assert.equal(keys[keys.indexOf('short_path') + 1], 'auto_triage', keys.join(','));
  });
});

// ---------------------------------------------------------------- settings page: Auto triage row (AC8)
class FakeText {
  constructor(text) { this.textContent = text; this.parentNode = null; }
}
class FakeNode {
  constructor(tag, doc) {
    this.tagName = tag.toUpperCase(); this.ownerDoc = doc; this.children = []; this.attrs = new Map(); this.listeners = {};
    this.parentNode = null; this.dataset = {}; this.style = { setProperty() {} }; this.own = ''; this.hidden = false; this.disabled = false;
    this.open = false; this.id = ''; this.className = ''; this.selected = '';
    const self = this;
    this.classList = {
      toggle(name, on) {
        const set = new Set(self.className.split(/\s+/).filter(Boolean));
        if (on === undefined ? !set.has(name) : on) set.add(name); else set.delete(name);
        self.className = [...set].join(' ');
      },
      add: (name) => self.classList.toggle(name, true),
      remove: (name) => self.classList.toggle(name, false),
      contains: (name) => self.className.split(/\s+/).includes(name)
    };
    if (tag === 'option') {
      let v = '';
      Object.defineProperty(this, 'value', { get: () => v, set: (x) => { v = String(x); } });
    }
  }
  append(...kids) { for (const k of kids) { const x = typeof k === 'string' ? new FakeText(k) : k; x.parentNode = this; this.children.push(x); } }
  replaceChildren(...kids) { for (const c of this.children) c.parentNode = null; this.children = []; this.append(...kids); }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); this.parentNode = null; }
  setAttribute(k, v) { this.attrs.set(k, String(v)); if (k === 'id') this.id = String(v); }
  getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
  removeAttribute(k) { this.attrs.delete(k); }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] ?? []).filter((f) => f !== fn); }
  async fire(type) { for (const fn of this.listeners[type] ?? []) await fn({ type, key: '', preventDefault() {} }); }
  focus() { this.ownerDoc.activeElement = this; }
  scrollIntoView() {}
  getBoundingClientRect() { return { height: 0 }; }
  get textContent() { return this.children.map((c) => c.textContent).join('') + this.own; }
  set textContent(v) { this.children = []; this.own = String(v); }
  get options() { return this.children.filter((c) => c.tagName === 'OPTION'); }
  get value() { return this.selected; }
  set value(v) {
    v = String(v);
    if (this.tagName !== 'SELECT') { this.selected = v; return; }
    this.selected = this.options.some((o) => o.value === v) ? v : (this.options[0]?.value ?? '');
  }
  set tabIndex(v) { this.attrs.set('tabindex', String(v)); }
  showModal() { this.open = true; }
  close() { this.open = false; }
}
function walk(node, pred) {
  for (const c of node.children ?? []) {
    if (pred(c)) return c;
    const r = walk(c, pred);
    if (r) return r;
  }
  return null;
}
function walkAll(node, pred, out = []) {
  for (const c of node.children ?? []) { if (pred(c)) out.push(c); walkAll(c, pred, out); }
  return out;
}
function loadPage(initialState) {
  const ids = {};
  const doc = { activeElement: null };
  const make = (tag, props = {}) => {
    const x = new FakeNode(tag, doc);
    for (const [k, v] of Object.entries(props)) x.setAttribute(k, v);
    return x;
  };
  doc.documentElement = make('html');
  for (const id of ['notices', 'field-live', 'lock-live', 'status', 'count', 'clear-user', 'clear-project', 'save', 'done', 'unlock', 'unlock-title', 'unlock-text', 'unlock-cancel', 'unlock-ok']) ids[id] = make('div', { id });
  ids.save.setAttribute('aria-disabled', 'true');
  const names = ['roles', 'skills', 'personality', 'language', 'pipeline', 'gates', 'scan', 'mods'];
  const tabs = names.map((name) => {
    ids[`panel-${name}`] = make('section', { id: `panel-${name}`, role: 'tabpanel' });
    ids[`tab-${name}`] = make('button', { role: 'tab', id: `tab-${name}`, 'aria-controls': `panel-${name}` });
    return ids[`tab-${name}`];
  });
  const radios = ['user', 'project'].map((v) => { const r = make('input', { id: `lvl-${v}`, name: 'lvl' }); r.value = v; r.checked = v === 'user'; ids[`lvl-${v}`] = r; return r; });
  for (const name of names) ids[`dirty-${name}`] = make('span');
  ids.lamps = make('div', { id: 'lamps' });
  ids['annun-list'] = make('div', { id: 'annun-list' });
  doc.body = { dataset: {} };
  const footer = make('footer');
  const main = make('main');
  Object.assign(doc, {
    createElement: (tag) => make(tag),
    createTextNode: (text) => new FakeText(text),
    getElementById: (id) => ids[id] ?? names.map((x) => walk(ids[`panel-${x}`], (y) => y.id === id)).find(Boolean) ?? walk(ids.status, (y) => y.id === id),
    querySelector: (sel) => (sel === 'meta[name="aico-token"]' ? { content: 'tok' } : sel === 'main' ? main : sel === 'footer' ? footer : sel === 'input[name="lvl"]:checked' ? radios.find((r) => r.checked) : null),
    querySelectorAll: (sel) => (sel === '[role="tab"]' ? tabs : sel === 'input[name="lvl"]' ? radios : [])
  });
  const script = /<script>([\s\S]*)<\/script>/.exec(fs.readFileSync(PAGE_FILE, 'utf8'))[1];
  const NodeLike = class { static [Symbol.hasInstance](v) { return v instanceof FakeNode || v instanceof FakeText; } };
  const context = vm.createContext({ document: doc, window: { addEventListener() {}, confirm: () => true }, fetch: async () => ({ status: 200, json: async () => structuredClone(initialState) }), Node: NodeLike });
  vm.runInContext(script, context);
  return {
    panel: (name) => ids[`panel-${name}`],
    setLevel: async (level) => { for (const r of radios) r.checked = r.value === level; await ids[`lvl-${level}`].fire('change'); await new Promise((resolve) => setImmediate(resolve)); }
  };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
function pageState() {
  const roles = ['architect', 'qa'];
  const plugin = { ...pluginDefaults(), roles: Object.fromEntries(roles.map((r) => [r, { name: 'Ava', model: 'sonnet', effort: 'medium' }])) };
  return {
    plugin, user: { version: 1 }, project: { version: 1 }, hasProject: true, language: { user: null, project: null },
    resolved: {
      revision: 'r1', roles: Object.fromEntries(roles.map((r) => [r, { name: 'Ava', model: 'sonnet', effort: 'medium', context_cap: 180000, source: {} }])),
      ignored: [], warnings: [], language: { tag: 'en', source: 'default' }, profile: { hasProject: true, fields: {}, options: {} }
    },
    personalities: { rule: { text_re: '^.*$', flags: '', max: 80, levels: ['low', 'medium', 'high'], phrases: {} }, roles: {}, ignored: [] }
  };
}
// The two exact hint texts from the Contract file (aico-settings Page (v4.2)).
function contractHints() {
  const text = fs.readFileSync(CONTRACT_FILE, 'utf8');
  const line = text.split('\n').find((l) => l.startsWith('Page (v4.2):'));
  assert.ok(line, 'Contract has a Page (v4.2) paragraph');
  const auto = /`auto-triage-hint`[^"]*?, exactly: "([^"]+)"/.exec(line);
  const short = /`short-path-hint`\) is, exactly: "([^"]+)"/.exec(line);
  assert.ok(auto && short, 'both hint texts are quoted in the Contract');
  return { auto: auto[1], short: short[1] };
}
const hintIds = (panel) => walkAll(panel, (x) => /-hint$/.test(x.id ?? '')).map((x) => x.id);

describe('settings page Auto triage row (aico-settings v4, AC8)', () => {
  test('the Auto triage row follows Short path in panel-pipeline, with no other hint between them', async () => {
    const page = loadPage(pageState());
    await settle();
    const ids = hintIds(page.panel('pipeline'));
    const short = ids.indexOf('short-path-hint');
    assert.ok(short >= 0, ids.join(','));
    assert.equal(ids[short + 1], 'auto-triage-hint', ids.join(','));
    const legends = walkAll(page.panel('pipeline'), (x) => x.tagName === 'LEGEND').map((x) => x.textContent);
    const iShort = legends.findIndex((l) => l.startsWith('Short path'));
    const iAuto = legends.findIndex((l) => l.startsWith('Auto triage'));
    assert.ok(iAuto >= 0 && iShort >= 0 && iAuto > iShort, legends.join(' | '));
    assert.ok(!legends.slice(iShort + 1, iAuto).some((l) => !/^(Short path|Auto triage)/.test(l)), 'nothing between the rows');
  });

  test('both levels: the Auto triage fieldset is described by auto-triage-hint', async () => {
    const page = loadPage(pageState());
    await settle();
    for (const level of ['user', 'project']) {
      if (level === 'project') await page.setLevel('project');
      const boxes = walkAll(page.panel('pipeline'), (x) => x.tagName === 'FIELDSET' && x.children.some((c) => c.tagName === 'LEGEND' && c.textContent.startsWith('Auto triage')));
      assert.ok(boxes.length >= 1, level);
      for (const box of boxes) assert.ok((box.getAttribute('aria-describedby') ?? '').split(' ').includes('auto-triage-hint'), level);
    }
    assert.ok(walk(page.panel('pipeline'), (x) => x.id === 'auto-triage-hint'));
  });

  test('both hint texts equal the texts quoted in the Contract', async () => {
    const want = contractHints();
    const page = loadPage(pageState());
    await settle();
    assert.equal(walk(page.panel('pipeline'), (x) => x.id === 'auto-triage-hint')?.textContent, want.auto);
    assert.equal(walk(page.panel('pipeline'), (x) => x.id === 'short-path-hint')?.textContent, want.short);
  });

  test('the Auto triage row offers on and off at the user level and the project level, no lock', async () => {
    const page = loadPage(pageState());
    await settle();
    for (const level of ['user', 'project']) {
      if (level === 'project') await page.setLevel('project');
      const group = walk(page.panel('pipeline'), (x) => x.id === `auto-triage-${level}`);
      assert.ok(group, `auto-triage-${level}`);
      const values = Array.from(group.radios ?? [], (r) => r.value);
      assert.deepEqual(values, ['', 'on', 'off'], level);
    }
  });

  test('the page source shows no innerHTML for the row and the hint id is wired through the shared row helper', () => {
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    assert.ok(!html.includes('innerHTML'));
    assert.ok(html.includes("'auto-triage-hint'"));
    assert.ok(html.includes('auto_triage'));
  });
});

void crypto;
