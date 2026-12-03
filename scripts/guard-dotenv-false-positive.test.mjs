// Tests for hooks/rules/dotenv.mjs#judge: brace globs of ordinary names and reads under the
// Claude home pass; every spelling that can name a dotenv file still denies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const { judge } = await import(pathToFileURL(path.join(root, 'hooks', 'rules', 'dotenv.mjs')).href);
const fixDir = path.join(root, 'hooks', 'fixtures', 'dotenv.M-SEC1');

const P = (raw) => ({ raw, expanded: null, real: 'Z:\\proj\\' + raw.replaceAll('/', '\\'), exists: false, dir: false });
const ev = (name, { paths = [], command = null } = {}) => ({ tool: { name, command, paths } });
const grep = (glob) => ev('Grep', { paths: [P(glob)] });
const glob = (pattern) => ev('Glob', { paths: [P(pattern)] });
const bash = (command) => ev('Bash', {
  command,
  paths: command.split(/\s+/).filter((t) => /[.\\/]/.test(t)).map(P),
});
const denies = (e, label) => assert.equal(judge(e).v, 'deny', label);
const allows = (e, label) => assert.deepEqual(judge(e), { v: 'allow' }, label);

test('hostile brace globs still deny', () => {
  denies(grep('{.env,x}'), '{.env,x}');
  denies(grep('{.ENV,x}'), 'upper case name');
  denies(grep('**/{.env,x}'), 'after a star dir');
  denies(grep('{a,{.env,b}}'), 'nested group');
  denies(grep('{a,.env*}'), 'star after .env');
  denies(grep('{a,.e?v}'), 'question mark');
  denies(grep('{a,.[e]nv}'), 'class');
  denies(grep('{a,.env.l*}'), 'env dot star');
  denies(grep('{a,*}'), 'bare star alternative');
  denies(grep('{a,?env}'), 'question at segment start');
  denies(grep('{a,[.]env}'), 'class at segment start');
  denies(grep('{' + 'a,'.repeat(2000) + '.env}'), 'oversized group');
  denies(grep('{a,'.repeat(40) + '.env' + '}'.repeat(40)), 'deep nesting');
  denies(grep('{a,b}'.repeat(30) + '.env'), 'brace explosion');
});

test('backslash separators around a brace group still deny', () => {
  denies(grep('src\\{a,.env}'), 'backslash before the group');
  denies(grep('src\\{a,x}\\.env'), 'backslash then dotenv name');
  denies(grep('{a,x}\\.env'), 'dotenv name after the group');
});

test('hostile Glob and Bash spellings still deny', () => {
  denies(glob('**/.env*'), 'Glob **/.env*');
  denies(glob('**/.env'), 'Glob **/.env');
  denies(glob('**/{a,.env}'), 'Glob brace');
  denies(bash('cat .env'), 'cat dotenv');
  denies(bash('cat ~/.claude/.env'), 'dotenv under the Claude home');
  denies(bash('cat ~/.claude/plugins/{a,.env}'), 'brace under the Claude home');
});

test('Grep brace globs of ordinary names pass', () => {
  allows(grep('**/{main-loop,lead-resume}.md'), 'md names');
  allows(grep('!{.company,node_modules,tests}/**'), 'negated exclusion');
  allows(grep('*.{ts,js}'), 'extensions');
  allows(grep('{src,lib}/**/*.mjs'), 'dir alternatives');
});

test('Glob brace of ordinary names passes', () => {
  allows(glob('**/{a,b}.md'), 'Glob {a,b}.md');
});

test('reads under the Claude home pass', () => {
  allows(bash('cat ~/.claude/plugins/cache/aico/aico/0.48.0/docs/contracts/handoff.md'), 'contract file');
  allows(bash('ls ~/.claude/projects'), 'projects dir');
});

test('fixtures for this change are present, shaped and judged', () => {
  const want = {
    'pass-grep-brace-md.json': ['Grep', 'allow'],
    'pass-grep-negated-brace.json': ['Grep', 'allow'],
    'pass-bash-claude-home.json': ['Bash', 'allow'],
    'block-glob-env-star.json': ['Glob', 'deny'],
    'block-grep-bang-then-env.json': ['Grep', 'deny'],
    'block-glob-bang-all.json': ['Grep', 'deny'],
    'block-grep-bracket-brace-env.json': ['Grep', 'deny'],
  };
  for (const [name, [tool, verdict]] of Object.entries(want)) {
    const j = JSON.parse(fs.readFileSync(path.join(fixDir, name), 'utf8'));
    assert.equal(j.hook_event_name, 'PreToolUse', name);
    assert.equal(j.tool_name, tool, name);
    assert.equal(typeof j.tool_input, 'object', name);
    const ti = j.tool_input;
    const e = tool === 'Bash' ? bash(ti.command) : tool === 'Grep' ? grep(ti.glob) : glob(ti.pattern);
    assert.equal(judge(e).v, verdict, `${name} verdict`);
  }
});

test('Grep glob with a leading ! followed by a dotenv spelling denies', () => {
  denies(grep('!x **/.env*'), '!x space **/.env*');
  denies(grep('!x,**/.env*'), '!x comma **/.env*');
  denies(grep('!x **/.e*'), '!x space **/.e*');
});

// Grep splits a glob on /\s+/; a piece holding both { and } is split on commas at brace depth 0
// (skipping [...] classes and \ escapes), any other piece on every comma.
test('D-5: Grep glob with a lone { in a class or escape still splits and denies', () => {
  denies(grep('!a[{] **/.env*'), '!a[{] space **/.env*');
  denies(grep('!a[{],**/.env*'), '!a[{] comma **/.env*');
  denies(grep('!a[{] **/.e*'), '!a[{] space **/.e*');
  denies(grep('!\\{ **/.env*'), '!\\{ space **/.env*');
});

test('Grep brace piece with a depth-0 comma is split and each part judged', () => {
  const long = '!{' + 'a'.repeat(3985) + '},**/.e?v';
  for (const g of ['!{a},**/.env*', '!{a},**/.e?v', '!{a},**/.en[v]', '!a[}]{b},**/.env*',
    '!a[[{]]{b},**/.env*', '!a\\{x\\},**/.env*', '!{a}x,{b},**/.env*', long,
    '{a},.env', '{a,b},.env', '{.git},*', '!{a},*', '!{a},.*',
    // tell the two escape rules apart: each is the only rule that splits one of these
    '!{a}\\\\,**/.env*', '!{a}\\.,**/.env*']) {
    denies(grep(g), g.slice(0, 40));
  }
});

test('Grep brace piece keeps: commas inside braces and escaped commas stay one part', () => {
  allows(grep('!{a}\\,**/.env*'), 'escaped comma after brace');
  allows(grep('!{a,b},**/*.md'), 'depth-0 comma then md glob');
  allows(grep('{a,b}/**/*.md'), 'braces only');
});

test('D-3 rest: Grep glob without a ! part splits on space and comma and denies', () => {
  denies(grep('x,.env'), 'x,.env');
  denies(grep('x .env'), 'x .env');
});

test('D-5 keeps: ordinary multi-piece and brace globs pass', () => {
  allows(grep('!{.company,node_modules,tests}/**'), 'negated brace exclusion');
  allows(grep('**/{main-loop,lead-resume}.md'), 'md brace names');
  allows(grep('**/*.{md,mjs}'), 'extension braces');
  allows(grep('!x **/*.md'), '!x space md');
});

test('Glob pattern !x/** keeps the base commit verdict (deny)', () => {
  denies(glob('!x/**'), 'Glob !x/**');
});

test('Grep path field !x that is a symlink to a dotenv file keeps the real-path check', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dotenv-link-'));
  try {
    const target = path.join(dir, '.env');
    fs.writeFileSync(target, 'K=v\n');
    const link = path.join(dir, '!x');
    try { fs.symlinkSync(target, link); } catch { t.skip('symlinks unsupported'); return; }
    const e = ev('Grep', { paths: [{ raw: '!x', expanded: null, real: fs.realpathSync(link), exists: true, dir: false }] });
    denies(e, 'symlink named !x resolving to a dotenv file');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('AC10: negated brace exclusion and md brace glob still pass', () => {
  allows(grep('!{.company,node_modules,tests}/**'), 'negated exclusion alone');
  allows(grep('**/{main-loop,lead-resume}.md'), 'md names');
});
