// review-depth --since <fix base>: depth over the fix range only (contract: docs/contracts/review-depth.md v1.5).
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const script = path.join(import.meta.dirname, 'review-depth.mjs');
const SLUG = 'rdfr';
const RM = { recursive: true, force: true, maxRetries: 5, retryDelay: 100 };

const tmps = [];
after(() => { for (const d of tmps) fs.rmSync(d, RM); });

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'rdfr-home-'));
tmps.push(HOME);
const ENV = () => {
  const e = { ...process.env, HOME, USERPROFILE: HOME, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(HOME, 'none') };
  delete e.NODE_TEST_CONTEXT;
  return e;
};

const PROJECT = '# P\n\n## Core\n<!-- c -->\n- skills/pipeline: wiring\n- scripts/check.mjs: gate\n\n## Modules\n- (none yet)\n';
const PROJECT_NO_CORE_ITEMS = '# P\n\n## Core\n<!-- c -->\n- skills/pipeline: wiring\n\n## Modules\n- (none yet)\n';

// A repo with a base commit on main and the run branch aico/<SLUG> checked out.
function repo() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rdfr-'));
  tmps.push(d);
  const g = (...a) => spawnSync('git', a, { cwd: d, encoding: 'utf8', env: ENV() });
  g('init', '-q', '-b', 'main');
  g('config', 'user.email', 't@t');
  g('config', 'user.name', 't');
  g('config', 'commit.gpgsign', 'false');
  g('config', 'core.excludesFile', os.devNull);
  fs.mkdirSync(path.join(d, '.company'));
  fs.writeFileSync(path.join(d, '.company/project.md'), PROJECT);
  fs.writeFileSync(path.join(d, 'a.txt'), 'a\n');
  g('add', '-A');
  g('commit', '-q', '-m', 'base');
  const head = () => g('rev-parse', 'HEAD').stdout.trim();
  const base = head();
  g('checkout', '-q', '-b', `aico/${SLUG}`);
  const commit = (file, text = 'x\n') => {
    fs.mkdirSync(path.dirname(path.join(d, file)), { recursive: true });
    fs.writeFileSync(path.join(d, file), text);
    g('add', '-A');
    g('commit', '-q', '-m', `c ${file}`);
    return head();
  };
  return { d, g, base, head, commit };
}

const rd = (d, args) => spawnSync(process.execPath, [script, ...args], { cwd: d, encoding: 'utf8', env: ENV() });
const since = (fx, fixBase, extra = []) => rd(fx.d, [fx.base, '--run', SLUG, '--since', fixBase, ...extra]);
const REFUSED = 'refused: --since needs a full object id with a base\n';

describe('fix range depth', () => {
  test('a fix range with no Core, Contract or security path is standard at tier high', () => {
    const fx = repo();
    fx.commit('skills/pipeline/wire.md');
    const fixBase = fx.head();
    fx.commit('src/util.mjs');
    const whole = rd(fx.d, [fx.base, '--run', SLUG, '--risk', 'high']);
    assert.equal(whole.stdout.split('\n')[0], 'full', 'the whole run at tier high stays full');
    const r = since(fx, fixBase, ['--risk', 'high']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(r.stdout, 'standard\n');
  });

  test('tier low, medium and none give standard for the same range', () => {
    const fx = repo();
    const fixBase = fx.commit('skills/pipeline/wire.md');
    fx.commit('src/util.mjs');
    for (const risk of ['low', 'medium']) assert.equal(since(fx, fixBase, ['--risk', risk]).stdout, 'standard\n', risk);
    assert.equal(since(fx, fixBase).stdout, 'standard\n');
  });

  test('Core paths of the fix range force full with a reason line', () => {
    const fx = repo();
    const fixBase = fx.commit('src/a.mjs');
    fx.commit('skills/pipeline/wire.md');
    const r = since(fx, fixBase, ['--risk', 'high']);
    assert.equal(r.stdout, 'full\nreason: skills/pipeline/wire.md — core path\n');
  });

  test('Contract and security paths of the fix range force full', () => {
    for (const [file, rule] of [['docs/contracts/x.md', 'contract path'], ['src/auth.mjs', 'security path'], ['hooks/h.mjs', 'security path (hooks)']]) {
      const fx = repo();
      const fixBase = fx.commit('src/a.mjs');
      fx.commit(file);
      const r = since(fx, fixBase, ['--risk', 'medium']);
      assert.equal(r.stdout, `full\nreason: ${file} — ${rule}\n`, file);
    }
  });

  test('a path changed only before the fix base is not judged', () => {
    const fx = repo();
    fx.commit('docs/contracts/x.md');
    fx.commit('src/auth.mjs');
    const fixBase = fx.head();
    fx.commit('src/b.mjs');
    assert.equal(since(fx, fixBase, ['--risk', 'high']).stdout, 'standard\n');
  });

  test('an empty fix range is standard with no reason, also at tier high', () => {
    const fx = repo();
    fx.commit('docs/contracts/x.md');
    const r = since(fx, fx.head(), ['--risk', 'high']);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, 'standard\n');
  });

  test('a fix base equal to the run base judges the whole run, tier high without its own reason', () => {
    const fx = repo();
    fx.commit('src/a.mjs');
    const r = since(fx, fx.base, ['--risk', 'high']);
    assert.equal(r.stdout, 'standard\n');
  });

  test('Core is read at the run base, never at the fix base', () => {
    const fx = repo();
    fx.commit('.company/project.md', PROJECT_NO_CORE_ITEMS);
    const fixBase = fx.head();
    fx.commit('scripts/check.mjs');
    const r = since(fx, fixBase);
    assert.equal(r.stdout, 'full\nreason: scripts/check.mjs — core path\n');
  });

  test('--json lists the fix-range paths and puts since right after base', () => {
    const fx = repo();
    const fixBase = fx.commit('src/a.mjs');
    fx.commit('src/b.mjs');
    const r = since(fx, fixBase, ['--risk', 'high', '--json']);
    const out = JSON.parse(r.stdout);
    assert.deepEqual(Object.keys(out).slice(0, 5), ['v', 'source', 'base', 'since', 'tier']);
    assert.equal(out.base, fx.base);
    assert.equal(out.since, fixBase);
    assert.equal(out.depth, 'standard');
    assert.deepEqual(out.paths.map((p) => p.path), ['src/b.mjs']);
    assert.deepEqual(out.reasons, []);
  });

  test('--json --lines counts the fix range only', () => {
    const fx = repo();
    const fixBase = fx.commit('src/a.mjs', '1\n2\n3\n');
    fx.commit('src/b.mjs', 'one\n');
    const out = JSON.parse(since(fx, fixBase, ['--json', '--lines']).stdout);
    assert.deepEqual(out.paths.map((p) => [p.path, p.lines]), [['src/b.mjs', 1]]);
  });

  test('without --since the output has no since key and keeps the v1.4 depth', () => {
    const fx = repo();
    fx.commit('src/a.mjs');
    const r = rd(fx.d, [fx.base, '--run', SLUG, '--risk', 'high', '--json']);
    const out = JSON.parse(r.stdout);
    assert.equal('since' in out, false);
    assert.equal(out.depth, 'full');
    assert.equal(rd(fx.d, [fx.base, '--run', SLUG]).stdout, 'standard\n');
    assert.equal(JSON.parse(since(fx, fx.base, ['--json']).stdout).since, fx.base);
  });
});

describe('fix range unavailable fails wide', () => {
  const UNAVAILABLE = 'full\nreason: fix range unavailable\n';

  test('a fix base that is not a descendant of the run base', () => {
    const fx = repo();
    fx.commit('src/a.mjs');
    fx.g('checkout', '-q', '--orphan', 'side');
    fx.g('rm', '-rfq', '.');
    fs.writeFileSync(path.join(fx.d, 'o.txt'), 'o\n');
    fx.g('add', '-A');
    fx.g('commit', '-q', '-m', 'orphan');
    const orphan = fx.head();
    fx.g('checkout', '-q', `aico/${SLUG}`);
    assert.equal(since(fx, orphan, ['--risk', 'high']).stdout, UNAVAILABLE);
    assert.equal(since(fx, orphan).stdout, UNAVAILABLE);
  });

  test('a fix base before the run base', () => {
    const fx = repo();
    const newBase = fx.commit('src/a.mjs');
    fx.commit('src/b.mjs');
    const r = rd(fx.d, [newBase, '--run', SLUG, '--since', fx.base]);
    assert.equal(r.stdout, UNAVAILABLE);
  });

  test('a fix base that is not an ancestor of the run ref', () => {
    const fx = repo();
    fx.g('checkout', '-q', '-b', 'sibling');
    const sibling = fx.commit('src/s.mjs');
    fx.g('checkout', '-q', `aico/${SLUG}`);
    fx.commit('src/a.mjs');
    assert.equal(since(fx, sibling, ['--risk', 'low']).stdout, UNAVAILABLE);
  });

  test('a well-formed id with no such object', () => {
    const fx = repo();
    fx.commit('src/a.mjs');
    assert.equal(since(fx, 'ab'.repeat(20)).stdout, UNAVAILABLE);
    assert.equal(since(fx, 'ab'.repeat(32)).stdout, UNAVAILABLE);
  });

  test('--json carries no paths and one fix range unavailable reason, since still echoed', () => {
    const fx = repo();
    fx.commit('src/a.mjs');
    const bad = 'cd'.repeat(20);
    const out = JSON.parse(since(fx, bad, ['--json', '--risk', 'high']).stdout);
    assert.equal(out.depth, 'full');
    assert.equal(out.since, bad);
    assert.deepEqual(out.paths, []);
    assert.deepEqual(out.reasons, [{ path: '*', rule: 'fix range unavailable' }]);
    assert.equal(out.truncated, false);
  });

  test('a HEAD that is not the run branch is still head not on run branch', () => {
    const fx = repo();
    const fixBase = fx.commit('src/a.mjs');
    fx.g('checkout', '-q', 'main');
    assert.equal(since(fx, fixBase).stdout, 'full\nreason: head not on run branch\n');
  });
});

describe('--since refusals (hostile values first)', () => {
  const cases = [
    ['a short sha', (fx) => fx.head().slice(0, 7)],
    ['a ref name', () => 'HEAD'],
    ['a branch ref', () => `aico/${SLUG}`],
    ['a leading dash', () => `-${'a'.repeat(39)}`],
    ['an option word', () => '--json'],
    ['a 41 character id', () => 'a'.repeat(41)],
    ['a 39 character id', () => 'a'.repeat(39)],
    ['a 63 character id', () => 'a'.repeat(63)],
    ['upper case hex', () => 'AB'.repeat(20)],
    ['a revision expression', (fx) => `${fx.head()}~1`],
    ['an empty value', () => ''],
    ['a line break in the id', () => `${'a'.repeat(39)}\n`],
  ];
  for (const [name, make] of cases) {
    test(`${name} is refused with exit 2`, () => {
      const fx = repo();
      fx.commit('src/a.mjs');
      const r = since(fx, make(fx));
      assert.equal(r.status, 2, `${r.stdout}${r.stderr}`);
      assert.equal(r.stdout, REFUSED);
    });
  }

  test('--since with no value is refused', () => {
    const fx = repo();
    const r = rd(fx.d, [fx.base, '--run', SLUG, '--since']);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, REFUSED);
  });

  test('--since twice is refused', () => {
    const fx = repo();
    const id = fx.commit('src/a.mjs');
    const r = rd(fx.d, [fx.base, '--run', SLUG, '--since', id, '--since', id]);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, REFUSED);
  });

  test('--since without a base is refused in every mode', () => {
    const fx = repo();
    const id = fx.commit('src/a.mjs');
    for (const args of [['--staged', '--since', id], ['--worktree', '--since', id], ['--since', id], ['--run', SLUG, '--since', id]]) {
      const r = rd(fx.d, args);
      assert.equal(r.status, 2, args.join(' '));
      assert.equal(r.stdout, REFUSED, args.join(' '));
    }
  });

  test('a refusal writes nothing to the repo', () => {
    const fx = repo();
    const id = fx.commit('src/a.mjs');
    assert.equal(since(fx, 'HEAD').stdout, REFUSED);
    assert.equal(fx.g('status', '--porcelain').stdout, '');
    assert.equal(fx.head(), id);
  });
});
