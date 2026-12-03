// A product Contract file is read header-only (first 300 bytes) whatever its size; a link or a non-regular file is still refused.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const script = path.join(import.meta.dirname, 'handoff-lint.mjs');
const roots = [];
after(() => { for (const r of roots) fs.rmSync(r, { recursive: true, force: true }); });

const ID = 'P20261203.000009';
const RUN = `${ID}/01-fix`;
const BIG = 64 * 1024 + 4096;

const handoff = (cite) => `---
step: 01
role: qa
task: ${RUN}
status: done
round: 0
base-commit: 079d7863b895c7359738a05977681fdbc33b4997
risk-tier: medium
contracts: [${cite}]
---
By: qa
## Did
- x
## Decisions
- y
## Blocking
- none
## Nits
- none
## Next
- z
`;

// A product root with docs/contracts holding the given files and a Handoff folder; returns the Handoff path.
function product(files) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'hl-large-'));
  roots.push(r);
  const cdir = path.join(r, 'docs', 'contracts');
  fs.mkdirSync(cdir, { recursive: true });
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(cdir, name), text);
  const dir = path.join(r, '.company', 'work', ...RUN.split('/'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(path.dirname(dir), '00-project.md'), 'A demo project\n');
  return path.join(dir, '01-qa.md');
}

const rootOf = (file) => path.resolve(path.dirname(file), '..', '..', '..', '..');

function lintCite(file, cite) {
  fs.writeFileSync(file, handoff(cite));
  const r = spawnSync(process.execPath, [script, file], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout };
}

// Link makers return false where the OS refuses (no privilege), so a case can skip instead of passing falsely.
function tryLink(make) { try { make(); return true; } catch { return false; } }

const large = (header, tail = '') => `${header}\n${'body line\n'.repeat(Math.ceil(BIG / 10))}${tail}`;

test('hostile: a folder named y.md in docs/contracts is refused and does not break other cites', () => {
  const file = product({ 'ok.md': '# Contract: ok v1.0\n\nbody\n' });
  fs.mkdirSync(path.join(rootOf(file), 'docs', 'contracts', 'y.md'));
  fs.writeFileSync(path.join(rootOf(file), 'docs', 'contracts', 'y.md', 'inner.txt'), '# Contract: y v1.0\n');
  const bad = lintCite(file, 'y v1.0');
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, /is not a Contract/);
  assert.equal(lintCite(file, 'ok v1.0').code, 0);
});

test('hostile: a symlink y.md to a valid small header is refused', (t) => {
  const file = product({ 'ok.md': '# Contract: ok v1.0\n\nbody\n' });
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'hl-outside-'));
  roots.push(outside);
  fs.writeFileSync(path.join(outside, 'target.md'), '# Contract: y v1.0\n\nbody\n');
  if (!tryLink(() => fs.symlinkSync(path.join(outside, 'target.md'), path.join(rootOf(file), 'docs', 'contracts', 'y.md')))) return t.skip('cannot create a symlink');
  const bad = lintCite(file, 'y v1.0');
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, /is not a Contract/);
  assert.equal(lintCite(file, 'ok v1.0').code, 0);
});

test('hostile: a symlink y.md to a large file with a valid header is refused', (t) => {
  const file = product({ 'ok.md': '# Contract: ok v1.0\n\nbody\n' });
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'hl-outside-'));
  roots.push(outside);
  fs.writeFileSync(path.join(outside, 'target.md'), large('# Contract: y v1.0'));
  if (!tryLink(() => fs.symlinkSync(path.join(outside, 'target.md'), path.join(rootOf(file), 'docs', 'contracts', 'y.md')))) return t.skip('cannot create a symlink');
  const bad = lintCite(file, 'y v1.0');
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, /is not a Contract/);
});

test('AC7: a Contract file over 64 KiB reads its header version, cite x v9.1 passes', () => {
  const file = product({ 'x.md': large('# Contract: x v9.1') });
  assert.ok(fs.statSync(path.join(rootOf(file), 'docs', 'contracts', 'x.md')).size > 64 * 1024);
  const r = lintCite(file, 'x v9.1');
  assert.equal(r.code, 0, r.out);
  assert.ok(!/is not a Contract|stale/.test(r.out), r.out);
});

test('AC8: a stale cite x v9.2 against a large file gives the same mismatch message as a small-file control', () => {
  const bigFile = product({ 'x.md': large('# Contract: x v9.1') });
  const small = product({ 'x.md': '# Contract: x v9.1\n\nbody\n' });
  const control = lintCite(small, 'x v9.2');
  assert.equal(control.code, 1, control.out);
  assert.match(control.out, /contracts cite x v9\.2 is stale, current v9\.1/);
  const r = lintCite(bigFile, 'x v9.2');
  assert.equal(r.code, 1, r.out);
  assert.equal(r.out, control.out);
});

test('AC9: only the first 300 bytes are read: bytes past 300 in a large file change nothing', () => {
  // Read in full, the header line would end in "z" and no longer match; cut at 300 bytes it matches.
  const file = product({ 'x.md': large(`# Contract: x v9.1${' '.repeat(400)}z`) });
  const r = lintCite(file, 'x v9.1');
  assert.equal(r.code, 0, r.out);
});

test('AC9: a second-line header past byte 300 in a large file is not read', () => {
  const file = product({ 'x.md': `no header here${' '.repeat(400)}\n# Contract: x v9.1\n${'body line\n'.repeat(Math.ceil(BIG / 10))}` });
  const r = lintCite(file, 'x v9.1');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /is not a Contract/);
});

test('a small file still indexes (control for the large-file cases)', () => {
  const file = product({ 'x.md': '# Contract: x v9.1\n\nbody\n' });
  assert.equal(lintCite(file, 'x v9.1').code, 0);
});
