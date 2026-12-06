# Changelog

All notable changes to the aico plugin. Versions follow the plugin's own releases.

## 1.6.4 — 2026-12-06
- Fixed: wording. The 1.6.3 note now says only pins of folders with a binary file that has CR bytes (for example any PNG) stop matching, and that `/aico:skills-vet recheck` re-vets and re-pins after your approval. The cooler says the walk-up and next-speaker list is the step 2 pick list (agents minus skip list), not just the first picks.

## 1.6.3 — 2026-12-06
- Note: since 1.6.1 the skills-vet folder hash treats binary files as-is, so pins of approved skill folders that contain a binary file with CR bytes (for example any PNG) no longer match, and the Lead's pin check flags them. If you vetted skills before 1.6.1, run `/aico:skills-vet recheck` once to re-vet and re-pin them. Recheck asks you to approve before it writes a new pin.
- Fixed: the cooler keeps the room at 2-5 people: no walk-up when 5 are there; an addressed Role who walks up into a full room first sends the longest-present colleague off; a name that is not a pickable Role is ignored for the next speaker.

## 1.6.2 — 2026-12-06
- Fixed: the Ship Gate Approve step now after the merge switches to main (or removes its worktree if one was used), then deletes the branch on GitHub and locally. Branches no longer pile up (lead, fix, feature, maintain, refactor).

## 1.6.1 — 2026-12-04
- Fixed: wording nits from the 1.5.0 and 1.6.0 reviews. Lead step 4 is split into short rules, "fail-closed" is now plain words, and "Verify once" names the base-commit run as its one exception. A project row turns a skill off with `off` in `when` (lead, skills-vet).
- Fixed: the skills-vet folder hash strips CR from text files only; a file with a NUL in its first 8000 bytes is hashed as-is (git's binary rule), same value in bash and PowerShell. The Hash section says it is untested on macOS, Linux and pwsh 7.
- Changed: the cooler says what happens when the addressed Role is not in the room (it walks up and speaks). The performance web-bundles rule is three bullets. qa and hands-on-tester name the Firefox profile flag next to Chromium's `--user-data-dir`. The writer checks are three short bullets.

## 1.6.0 — 2026-12-04
- Role skills. New Playbook `/aico:skills-vet` (modes `seed`, `add`, `recheck`) vets third-party skills and writes the approved list to `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/aico/role-skills.md`, each row pinned by a folder hash. A project can only pick from, or turn off, rows you vetted, in `## Role skills` in `.company/project.md`. Old `## Design skills` lines are not read; re-add them with `/aico:skills-vet add`.
- The Lead names the approved skills in each dispatch, and Roles load only those. Sourcing rules 4-5 now allow vetted script skills and refs-only use (impeccable); `ui-design` and `stack-detect` no longer hardcode skill names.

## 1.5.0 — 2026-12-04
- Cooler fixes: a skip list keeps odd Roles (reprompter, vuln-scanner, reviewers) out of the random pick, a next-speaker rule, and fixed `###`/`####` template headings. The editor gets read-only Bash (git diff/log, gh api, curl to check a source).
- Past lessons became Role rules in lead, architect, qa, code-reviewer and review: verify "every" claims on real artefacts, estimate from measured times, run commands in the foreground, never call a failure pre-existing without a run at the base commit.
- Builder and reviewer rules from another project's lessons: qa and hands-on-tester (every variant and state, real input events, throwaway browser profile, never touch the CEO's credentials), writer (check docs against shipped source and the running app), lead, security-check (client/server sanitise conformance test), performance (budget per output chunk), ui-design (judge colour themes side by side).

## 1.4.0 — 2026-12-03
- The cooler is back: `/aico:cooler [topic] [turns=N | listen]`. 2-3 random Roles chat at the water cooler, unmoderated, one line per turn; others walk up or leave. Saved as a script in `.company/cooler/` with an Overheard list; nothing is built. `/aico:brainstorm` takes a cooler file, its Overheard list as the idea.

## 1.3.1 — 2026-12-03
- Work lists always live in `.company/`, never in the repo or `docs/`. Nits and lessons join the archive-then-remove rule. Unfixed nits from an approved Ship Gate go to `.company/nits`.

## 1.3.0 — 2026-12-03
- Finished items are archived, then removed. When an item from roadmap, todo, tofix, cooler or brainstorms is finished, it is copied to `.company/archive/<list>/` with the date and result, then deleted from the list. Rule in `aico:lead`; brainstorm, feature and fix point to it.

## 1.2.1 — 2026-12-03
- The status line shows "aico vX.Y.Z" again. A tiny mod reads plugin.json once at session start. It has no tool-call hooks.

## 1.2.0 — 2026-12-03
- Long runs without CEO action. Role reports are at most 15 lines. M/L plans live on disk with boxes ticked as tasks finish, so a run resumes on its own after auto-compaction or a restart. L work runs in milestones: each ends in a commit and its own review, with one Ship Gate at the end. Test runs print only the summary and the failures.

## 1.1.0 — 2026-12-03
- Review and QA now prove a change is valid, not only free of bugs. Each acceptance criterion needs a test that passes, and that fails when the code is broken on purpose. The break is restored exactly (same `git diff` hash). A test that survives the break blocks the change. The Ship Gate shows this proof.

## 1.0.0 — 2026-12-03

- Breaking: slim rewrite. Old state is at git tag `pre-slim`.
- Removed: hooks, guards, context cap, ledgers, run state, contracts and ADR machinery, dashboard, settings console, the project-manager Lead agent.
- The main session is the Lead. superpowers is the engine (brainstorming, plans, TDD, verification).
- Secret-file protection is now Claude Code permission deny rules, not a hook.

## [Unreleased]

### Added
- Low-risk feature route: triage sends an XS or S feature at risk low to `/aico:feature` (`route feature`). After your Approve the run skips security, architect and Senior Engineer; the builder writes the plan. A forced-high path still returns it to high. `tier-sets` v2.2, `run-state` v3.3.
- Setting `pipeline.auto_triage` (`on` or `off`, default `on`): the Lead runs triage first for a feature or fix. New Auto triage row on the settings page; the Short path hint is reworded. `aico-settings` v4.2.

### Fixed
- Reviewers without the Lead's rule-check rows run `rule-check run --no-tests` (new flag, skips `node-test`) instead of the full suite. rule-check contract v2.3.
- cap.M2: the Stop guard blocks a Lead stop while background Steps still run (drain block has its own rule and reason). Hook-event contract v1.6, context-guard v3.2.

## [0.48.0] - 2026-11-28

Rollback: node scripts/stable.mjs 0.47.2

### Changed
- One Ship Gate per change: approving a feature or fix covers push, PR and merge once all CI is green (Windows included). Tag and release are never bundled: a release is always its own CEO approval. PR #117.
- Nits no longer ask the CEO: one bounded nit Fix Step after the last clean review, leftovers go to Debt. Past the Fix-round limit a test-quality-only blocker gets one automatic extra round; only correctness or security blockers ask. PR #117.
- Tier check (`tier-sets` v2.1): begin pins the untracked `.company/` governance files and pre-existing untracked `.gitignore` files, so normal runs no longer go high on their first check; any change after begin still forces high. PR #117.

### Fixed
- Ship Gate is never approved by wording in the request: only the CEO's own approval counts. PR #114.
- Tests: retry temp dir cleanup (RM_OPTS in harness and exit sweep) to stop Windows flakes, plus review follow-ups R-1 and R-2. PR #115.
- Tests: load-robust timing in the diff-facts big-range and self-protect speed checks. PR #118.

## [0.47.2] - 2026-11-27

Rollback: node scripts/stable.mjs 0.47.1

### Changed
- Tests only: pin the run-state active-run prefilter over 1000 Step files and fresh-state edge cases in the Stop hook cost test (R-15), plus review nits R-3 to R-7. PR #112.

## [0.47.1] - 2026-11-27

Rollback: node scripts/stable.mjs 0.47.0

### Fixed
- Stop hook idle run check now costs a constant amount: it skips stale runs by mtime and caps the folder stat walk (names sorted by numeric Step), so a large `.company/work` no longer slows the Stop hook. Run-state contract bumped to v3.2 (Active run prefilter). PR #110.

## [0.47.0] - 2026-11-26

Rollback: node scripts/stable.mjs 0.46.1

### Added
- **Optional Handoff fields** (contract handoff v3.1): `tests:`, `closes:`, `open:` and `next-step: <role id> — <goal>` (or `none`). `handoff-lint` checks their shape and warns when `next-step:` names a different Role than the first `## Next` bullet.
- **`step-close` passes lint warnings through** (contract step-close v1.3), so the Lead sees them even when the lint passes.
- **`base` token in Rules per task** (contract rule-check v2.1): a row starts with `base` to stand for the IDs on the `## Base rules` line. `slices` expands it before the security-Must check; a row using `base` without that section fails.

### Changed
- Handoff writing rules (`aico:handoff`): Did never repeats `files-touched`, Did and Decisions hold no commit or lint boilerplate, `## Next` may be `- see next-step:`.
- Lead route order: `route next` JSON from `step-close`, else `next-step:`, else the first `## Next` bullet.

## [0.46.1] - 2026-11-25

Rollback: node scripts/stable.mjs 0.46.0

### Fixed
- Guard hook no longer blocks tool calls on a busy machine. The hook-host timeout rises from 10 s to 30 s (self-exit 25 s, SessionStart 28 s). Another session's test workers starved node starts past 10 s, and with `onFailure: "block"` every tool call failed with `hook ... timed out`. A normal call still takes about 0.4 s.

## [0.46.0] - 2026-11-25

Rollback: node scripts/stable.mjs 0.45.3

### Removed
- `rule-check fill-security` (contract rule-check v2.0). It copied every loaded pack's security Must rows into the Ruleset: 78 rows in one run, 73 unwanted, the longest 7909 characters. `slices` already reads security Musts straight from the committed packs, so the guarantee holds without the copies. `aico:ruleset` now says never copy them; an old `## Security rows (filled by rule-check)` section is ignored and may be deleted.

## [0.45.3] - 2026-11-25

Rollback: node scripts/stable.mjs 0.45.2

### Fixed
- **A dead run no longer stays active forever.** Every subagent that stopped, from any session, added a row to the open run and reset its 12-hour stale clock. A run that was never ended kept counting as active, so the context guard refused the main session any helper agent other than the Lead. Rows from non-aico subagents no longer count as run activity (PR #102).
- **The `.env` guard no longer refuses code written through a heredoc.** A pattern such as `.*` inside a heredoc body was read as a file glob that could match `.env`. The shell never expands globs there, so a body is now checked for literal `.env` names only (PR #102).

### Added
- **A test that every CEO-only command says when to use it.** It fails if a skill with `disable-model-invocation: true` has no "Use when", "Use for" or "Use after" in its description (PR #101).

## [0.45.2] - 2026-11-24

Rollback: node scripts/stable.mjs 0.45.1

### Changed
- **Gate result words have one source.** `lead-relay open` now takes the allowed Gate option results from `run-state`, so the two lists can no longer drift apart (PR #98).
- **CEO-only command descriptions say when to use them.** The 10 CEO-only commands (bug, grill, grill-me, grill-with-docs, help, idea, pentest, to-spec, to-tickets, version) now carry a "Use when" sentence in the / menu, and the lead skill links its project template (PR #97).

### Fixed
- **Two tests no longer fail on a busy machine.** The long-word timing test and a hook-host fixture test failed every full `npm test` run under load, which blocked `scripts/release.mjs`. They now check what they mean to check without depending on CPU speed (PR #99).

## [0.45.1] - 2026-11-24

Rollback: node scripts/stable.mjs 0.45.0

### Fixed
- **Roles never wait on a background command notice.** A Role that started a command in the background could stall on a notice that never came. The handoff rule now tells Roles to poll for the result instead, and it covers long commands too. Regression tests cover both and run in `npm test` (PR #94, PR #95).

## [0.45.0] - 2026-11-23

Rollback: node scripts/stable.mjs 0.44.3

### Added
- **`step-close`.** One command closes a Step: lint the Handoff, check scope, commit the Handoff and its `files-touched`, record cost, mark the plan task done, sync the tier set and print the next Step. It replaces six to nine separate Lead calls. Contract: `step-close` v1.0 (new).
- **`ship-check`.** One command runs every pre-Ship check (clean branch, contests, rule drift, cost, review loop, tier and owed Steps, Lead peak, worktrees) and prints one line each. Any `block` stops the Ship Gate. Contract: `ship-check` v1.0 (new).
- **`pipeline.plan_review`.** `off` or `on`, default `off` at every tier. A plan with Contract majors gets a plan review only when you turn it on. `majors` prints `skipped (settings off)` otherwise. Contract: `plan-review` v1.5.
- **Security skipped when nothing sensitive changed.** Below high risk, Security is skipped when a diff touches no config, Contract, binary, unknown or guard path; a later raise gives an `owed: security` block at the Ship Gate. Contracts: `route` v2.0, `diff-facts` v1.1.
- **Stale-test fails go to Debt.** After the last Fix round the Lead asks: Ship with Debt (Recommended), Cut scope or Extra round.

### Changed
- **Settings v4.0 (breaking).** `pipeline.second_reviewer`, `pipeline.second_reviewer_model`, `pipeline.review_format` and the mod id `efficient-browser-use` are retired. A stored value is ignored with a note; `set` on one and `set-mod efficient-browser-use` are refused; `get` no longer lists them. Contract: `aico-settings` v4.0.
- **Handoff v3.0 (breaking) and review.** One Handoff format for every Role. Review depth and Contract checks: a Contract change forces high risk only on a major bump. The medium set drops the compliance pass. Contracts: `handoff` v3.0, `dispatch-prompt` v6.0, `tier-sets` v2.0, `review-loop` v2.0.
- **Pipeline skill is 50 lines or fewer.** Its rules moved to references named by trigger. Contract cites are by name, not version.
- **One QA task per Module wave.** Contract: `plan-tasks` v1.11.

### Removed
- **The second reviewer.** The fresh reviewer no longer reviews code; it reads plans only, and only with plan review on.
- **The pilot format.** No top block, findings rows or findings ledger; `review-loop mark` and `churn` are gone.
- **The `model-floor` guard.** Three guards remain: `cap`, `dotenv`, `self-protect`. The floor stays in the dispatch rule; no hook re-checks it.
- **The browser screenshot saver (`efficient-browser-use`).** Contracts: `mod-manifest` v1.2.

### Fixed
- **The Lead polls for the Output file and never waits on a notice.** A lost agent notice used to stall a run. The Lead now polls the Step's Output file in calls under 150 s; a Step that never writes one ends the run as blocked with a clear lost-Step exit. The pipeline contracts and Lead tests follow.

## [0.44.3] - 2026-11-19

Rollback: node scripts/stable.mjs 0.44.2

### Fixed
- **Background Lead spawns keep their result.** A Lead started in the background could lose its `STATUS` line, and a slow hook host could block the run. The hook host now writes the Lead result record, a shield file protects it, a refused `again` on an ended run is explicit, and the host has a timeout. Contracts: `lead-relay`, `mod-hook` v1.3, `hook-event` and `context-guard` (bumps).

## [0.44.2] - 2026-11-18

Rollback: node scripts/stable.mjs 0.44.1

### Fixed
- **Worktree reconcile.** After a worktree and its branch were removed by hand, `worktree cleanup` stopped for ever on `record mismatch` and nothing could clear the record. The new `worktree reconcile <slug> <id>` command writes a `remove` event with `reconciled: true`, and `protocheck` reads such an end as unknown. Contract: `worktree` v1.5 (additive).

## [0.44.1] - 2026-11-18

Rollback: node scripts/stable.mjs 0.44.0

### Fixed
- **Run-stage accepts `shipped`.** `shipped` is now a valid final close-out stage in a run record, so a finished run no longer fails the stage check. The dashboard maps `shipped` to the ship-gate column. Contracts: `run-stage` v1.2 and `dashboard` v2.2.

## [0.44.0] - 2026-11-18

Rollback: node scripts/stable.mjs 0.43.0

### Added
- **The Lead runs as a subagent.** The Project Manager is now the plugin agent `aico:project-manager`, started by the main session in the foreground. Main only spawns it; the Lead spawns every Role. The Lead is not a Role, so the count stays 36 Role agents. When the Lead nears its context cap it ends with `STATUS: handover` and main starts a fresh Lead. Contract: `lead-relay` v1 (new).
- **CEO answers come from the hook.** A Gate or question form goes through `lead-relay open`; the CEO's pick is recorded by a hook, not typed back by the Lead. A non-auto Gate passes only on a recorded answer that is newer than the last pass of that Gate, so one pick passes one Gate once. `auto` is read from the resolved settings. A shell run of the `answer` adapter is denied.
- **Runs-in line.** Each Playbook that has the CEO-only guard now opens with a `Runs-in` line before its Help line, so the CEO sees where it runs. Contracts: `company-type` v2.3 and `reprompt` v2.7.

### Changed
- **Hand-over has one path.** A capped Lead ends its turn and main starts a fresh Lead; a declined form waits for `resume`. The cap budgets the Lead, never main. Contracts: `context-guard` v3.0 and `lead-handoff` v3.0 (majors), `hook-event` v1.4, `run-state` v3.1, `step-times` v1.3.
- **Guards leave the shell alone** (ADR 0079). The `git add` guard is gone: four guards remain (`cap`, `dotenv`, `model-floor`, `self-protect`). Shell commands are checked only for `.env` and for writes to run records; a target the check cannot resolve passes, and a command over 200000 characters is refused. `self-protect` fails closed on a `pwsh` command with an encoded flag. Contracts: `mod-hook` v1.2, `mod-manifest` v1.1.
- **Hook pins hash the same bytes on every OS.** A pin is the SHA-256 of the file with CRLF turned into LF, so Windows and Linux agree. Every pin was rewritten once.

### Removed
- **`lead-session-mcp` is retired.** The `lead_new_session` tool and its MCP server are deleted; the history is in ADR 0077. Contract: `lead-session-mcp` v2.1 retired.

## [0.43.0] - 2026-11-17

Rollback: node scripts/stable.mjs 0.42.1

### Added
- **Diff facts.** `node scripts/diff-facts.mjs write <slug> <NN-role>` classifies a finished Step's change once and saves it under `.company/work/<run>/facts/`. Triage, the merge test and CI read that file instead of working it out again. `ui_changed` is `false` only when every path is docs or tests; locale, theme, CSS, config, rename-only, binary and unknown paths all count as UI. `show --base <commit> --head <commit>` prints the same facts for two commits. Needs git 2.40 or later; older git refuses every command with `git failed`. Contract: `diff-facts` v1.0.
- **Route.** Triage writes the Steps of a `feature` or `fix` run, with merges and skips and a one-line reason for each, to `route.jsonl` in the run folder. The pipeline runs that list and nothing else. `node scripts/route.mjs dry <draft.json> --base <commit> --head <commit>` previews which Roles a diff would skip; the preview sets no skip and no Gate. A Role with no `when:` entry, a path of unknown kind or missing facts always runs. `qa`, `security` and protected Roles are never skipped. The only merge is the size S QA check and the review into one `code-reviewer` Step, and it splits back into two Steps when a Contract changed or an earlier Handoff is `needs-ceo`. Contract: `route` v1.0; data in `company/step-budgets.json` and `company/role-when.json`.
- **Step budget lint.** `node scripts/check.mjs --route <file>` fails a route that is over its Playbook's Step budget and names the Playbook, the budget and the count.
- **stepKey.** `node scripts/step-key.mjs` builds a versioned key per Step (dispatch, model, input hashes, Node version, OS, lockfile, `check.mjs` hash, names and salted hashes of env vars) and logs every result to `step-keys.jsonl`. Env values never reach the log. Any doubt, error or missing input is a miss. stepKey reuses a Handoff only on a full key hit in a Fix round; the Ship Gate never does. `step-key.mjs stats <slug>` shows how many Steps were reused. Contract: `step-key` v1.0.
- **Cold runs.** `node scripts/check.mjs --cold` (or `AICO_COLD=1`) reads and writes no cache. Tags, the nightly run and the Ship Gate always run cold. If a cold and a cached result differ, cold wins, the entry is purged and both results are logged.
- **A11y smoke job.** `scripts/a11y-smoke.mjs` is a static check of tracked HTML pages for a few markup barriers, with no browser. Run it by hand with `node scripts/a11y-smoke.mjs [file.html ...]`; it exits 1 on a barrier or an unreadable file.

### Changed
- **Faster CI on pull requests.** A new push cancels the older run on the same branch; a tag run is never cancelled. On a PR the Windows tests run and the Linux and macOS `check` steps are skipped one by one, so the required check names still report success. A docs-only PR skips the test steps the same way. `setup-node` uses the npm cache; a cache miss is not a failure.
- **Cold runs in CI.** Tags run cold on the full OS matrix (Linux, macOS, Windows). The nightly run (03:17 UTC) runs cold on Linux and Windows. The a11y job runs on a PR only when `ui_changed` is true, and always on tags and the nightly run.
- **Contracts.** `test-run` v1.2, plus the new `diff-facts`, `route` and `step-key` above.

## [0.42.1] - 2026-11-16

Rollback: node scripts/stable.mjs 0.42.0

### Fixed
- **Cooler and brainstorm dispatch real Role agents.** Each Role turn in `/aico:cooler` and `/aico:brainstorm` is one `aico:<role>` Agent call. The Lead never writes or speaks a Role's line; a Role line enters the file only from an Agent result. The cooler data rule, above Turns, covers the CEO's topic again. Regression test: `scripts/playbook-role-dispatch.test.mjs`.

## [0.42.0] - 2026-11-16

Rollback: node scripts/stable.mjs 0.41.0

### Added
- **Handoff lint reads product docs and contracts.** `handoff-lint` takes the Contract versions it checks from the product's own `docs/contracts` files, so the installed lint and the repo lint agree (PR #81). An opt-in test, `AICO_CHECK_INSTALLED=1 node --test scripts/handoff-lint-installed-agree.test.mjs`, compares the installed plugin with the repo.

### Changed
- **No background-task record with `AICO_GUARDS=off`.** `context-guard` v2.2 states it: the host writes no `bg` row then, so a hand-over does not wait for background tasks. `hook-event` v1.3 lists the `bg` row as written only with guards on.
- **Contracts bumped.** `lead-session-mcp` v2.1, `context-guard` v2.2, `hook-event` v1.3, `lead-handoff` v2.5 (turn adapter and turn mark documented).

### Fixed
- **Security hardening of the automatic new Lead (S-1 to S-6).** `lead-replace` rechecks the Claude PID (S-1) and the turn before each send (S-2); `console-type` refuses non-ASCII text (S-3) and checks raw stdin bytes (R-5); `lead-launch` refuses a failed `exactWorkPath` (S-4) and handles an async spawn error (S-5); the hook host skips the guard row when guards are off (S-6).
- **Turn mark nits.** A non-regular turn file now blocks typing (R-22); a bad turn payload, including an oversize one, still writes a mark (R-23, R-13); any newer turn mark blocks typing (R-14).

## [0.41.0] - 2026-11-15

Rollback: node scripts/stable.mjs 0.40.1

### Added
- **A new Lead starts by itself at the context cap, on Windows.** When the frozen Lead calls `lead_new_session`, a helper waits for background tasks and the end of the turn, then types `/clear` and the hand-over prompt into the same console. On macOS and Linux the call returns `refused: unsupported terminal` and the frozen Lead shows the command to run by hand. Not yet proven in a real Claude session; the first real hand-over is the test. Contracts: `lead-session-mcp` v2.0.

### Changed
- **A frozen Lead may call `SendFeedback`.** `context-guard` v2.1. Background launches are now recorded as `bg` rows (`hook-event` v1.2).

## [0.40.1] - 2026-11-15

Rollback: node scripts/stable.mjs 0.40.0

### Fixed
- **Guards no longer refuse the first guarded call of a session.** A missing or invalid guard snapshot is now rebuilt on the spot and used for that call, instead of denying with `snapshot-invalid`. See the `mod-hook` contract.

## [0.40.0] - 2026-11-14

Rollback: node scripts/stable.mjs 0.39.0

### Added
- **Five guards check every tool call.** Rules aico used to leave to skill text now run as hooks, in the Lead and in every Step, so a Role cannot skip them. A refused call shows a short reason with a rule ID. The first refusal of each guard shows you one note; later ones are counted. See [Guards](documentation/concepts/guards.md).
- **Switchboard, `/aico-mods`.** One pane lists every mod and guard, switches the savers on or off and shows the last five refusals. Guards show `locked on`. It writes through aico settings only.
- **Savings, `/aico-savings`.** Shows the median real tokens per Step of this run next to the runs before the guards. With no data it says `no data` or `unmeasured`.
- **Token-saving pack mods, Lead session only.** Cache clock (a countdown; it sends no ping and makes no model call), Browser screenshot note (off by default; never shrinks hands-on-tester evidence), Switchboard and Savings. A saver only shows you a note. It never refuses a call, and it cannot override a Role's model, the model floor or the cap. Credit to Ben AI in `NOTICE` (removed in 1.0.0 with the mods).
- **Off switch.** Launch Claude Code with `AICO_GUARDS=off` and the guards stand down in the Lead session. Steps stay guarded. An agent cannot set it.

### Changed
- **The context cap is enforced by one guard.** The handoff mod now warns and freezes at 162000 and hands over at 180000 at the default cap; the earlier cap code is gone. A bad `context_cap` value (0, negative, text, a decimal, over 250000) falls back to 180000 with one warning that names it.
- **Setup stops when a guard is missing.** If a guard is missing, off or changed, a run does not start and names it.
- **Settings edits apply at the next Step.** A half-written settings file makes the guards deny and the savers pass.
- **If Claude Code renames a hook field**, you are warned, savers switch off and the guards deny with `hook-payload-changed`.
- **Guard refusals you may notice:**
  - `git add` with a bare pathspec (`.`, a directory, or a wildcard), `-A`, `--all`, `-u` and `git commit -a` are denied. Where aico cannot tell what a pathspec stages, it denies. `git add <file>` still passes.
  - Reading `.env` through a wildcard or shell expansion is denied, as are Read, Edit, Write and shell reads of `.env` and `.env.<x>`. `.env.example`, `.env.sample` and `.env.template` pass.
  - Writes to aico's own settings, hooks, rule table and pins are denied, also by a shell command with a relative path.
  - A dispatch on a model below the Role's floor is denied. A dispatch with no model passes.
- **Guards stop accidents, not a determined attacker.** A command built to get around them can succeed. Known gaps are tracked as Debt.
- Contracts: `context-guard` v2.0, `run-state` v3.0, `aico-settings` v3.0 (all breaking), `aico-mods` v2.2, and new `hook-event` v1, `mod-hook` v1, `mod-manifest` v1. ADRs 0070, 0071, 0072.

### Fixed
- **The dotenv star-versus-env check applies to PowerShell only.** A POSIX shell no longer gets a false refusal from it.

## [0.39.0] - 2026-11-14

Rollback: node scripts/stable.mjs 0.38.1

### Changed
- **The context cap is a setting again, default 180000.** Every Role's context cap is now 180000 tokens by default (was 95000), and Roles and the Lead hand over at 90% of it, 162000 at the default (was 85500). A stored `pipeline.context_cap` now takes effect: the value is resolved project over user over the plugin default, range 60000 to 1000000, and frozen when a run starts, so a change applies from the next run. A stored `roles.<role>.context_cap` is still validated and has no effect. `get` adds `pipeline.context_handover` (derived, never stored) and `pipeline.source.context_cap`. The context guard stays: it stops a Role at the run's hand-over point. Check any `context_cap` left in an old settings file, because it now applies. Contracts: `aico-settings` v2.2, `run-state` v2.1, `dispatch-prompt` v5.3, `context-guard` v1.2, `lead-handoff` v2.3, `token-ledger` v1.13, `dashboard` v2.1, `aico-mods` v2.1, `plan-tasks` v1.10, `handoff` v2.7 (all minor). ADR 0069 replaces ADR 0047.

## [0.38.1] - 2026-11-14

Rollback: node scripts/stable.mjs 0.38.0

### Fixed
- **Settings page polish.** The Skills tab lists cards in a fixed 4-column grid, personality tab rows match the console preview, and the segmented-field hint and error attach to the group wrapper for assistive tech. Contract: `aico-settings` v2.1 (unchanged).

## [0.38.0] - 2026-11-13

Rollback: node scripts/stable.mjs 0.37.0

### Changed
- **Settings page rebuilt to match the Hallmark console preview.** `scripts/settings-page.html` and `scripts/settings-server.mjs` are rebuilt to the approved Hallmark console preview, with arrow-key lock handling and focus restored to the radio after an unlock is cancelled. Contract: `aico-settings` v2.1 (additive). Accepted gaps: there is no lock label while a setting is unlocked, and the Skills readout lists only catalog skills.

## [0.37.0] - 2026-11-13

### Added
- **ADHD mode.** `/aico:i-have-adhd [help]` makes replies start with the next action, number the steps, say `step n of m` and end with one next action. CEO-only. It lasts for the session, ends on "stop adhd mode" or "normal mode", and is never saved. Gate summaries, forms and Handoffs stay unchanged. Adapted from [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) (MIT, notice in `skills/i-have-adhd/LICENSE`). Contract: `company-type` v2.2.

### Removed
- **Blast Radius is removed.** Aico no longer asks, warns or refuses on a `git commit` that touches Core, Contract or security paths. This removes a security guard. The guard now runs in review: aico:review, aico:contracts and aico:security-check make an unplanned Core, Contract or security-relevant change Blocking. If you want a commit guard, add a git hook in your repository. A stored `mods.blast_radius` key is ignored on read with one warning (`mods.blast_radius: ignored, removed in aico 0.37.0`) and refused on save; the first save from the settings page removes it. Aico now has three mods: Savvy, Cache Tax and Reflect. Contracts: `aico-mods` v2.0, `aico-settings` v2.0 (both breaking). ADR 0068.

### Changed
- **Settings page matches the control console look.** `scripts/settings-page.html` now uses the same visual style as the control console.

## [0.36.0] - 2026-11-12

Rollback: node scripts/stable.mjs 0.35.0

### Changed
- **Cache Tax clock follows your Lead's cache lifetime.** The lifetime is read from the Lead transcript: `5 min (measured)` or `1 h (measured)`. When it cannot be read, the clock uses 60 minutes and labels it `1 h (assumed)`. One-hour output is unchanged. Outside an active run nothing is read, so the label is `1 h (assumed)`. Contracts: `aico-mods` v1.9, `lead-handoff` v2.2 (`ttl` in `ctx --json`).
- **Windows CI runs in 4 parallel shards.** `npm test` on Windows is split into four jobs (`windows-test`, shards 1 to 4), each running `npm test -- --test-shard=<i>/4`. A failed shard does not stop the others. `npm run check` runs once, in shard 1. Ubuntu and macOS still run one job each. The goal is a Windows wall time of 8 minutes or less per PR; the figure is measured over the first 5 PRs after merge and reported then.
- **One Windows check name.** A new job `check (windows-latest)` waits for all shards and is red when a shard fails, is cancelled or is skipped, or when the cover check below finds a gap. The three names `check (ubuntu-latest)`, `check (windows-latest)` and `check (macos-latest)` stay as before. Main has no required checks set yet; turning them on is a repo setting.
- **`npm test` takes flags.** Anything starting with `-` goes to `node --test` unchanged, for example `npm test -- --test-shard=2/4`. Run without flags, `npm test` runs the full suite as before.
- **Per-file time limit on every OS.** Without a `--test-timeout=<ms>` flag, `npm test` adds `--test-timeout=1200000` (20 minutes). A test that never finishes now fails by name. A file whose tests are done but whose open handle keeps the process alive is ended after the limit plus up to 30 s, with the stderr line `aico test: watchdog: <file> did not end within <ms> ms`, and the run exits non-zero. A file that blocks its event loop with a synchronous endless loop is not caught; the CI job timeout stops it.
- `npm test` refuses a `--test-timeout` that is not a whole number from 1 to 86400000, and `--test-isolation=none`, with one stderr line and exit 1 before any test runs.

### Fixed
- **Plan Gate no longer blocks absolute `/work/...` product files.** An absolute path whose first folder is `work` lost its leading slash and was read as a run record; only paths under `.company/work` or a relative `work/` count now.

### New
- **Token breakdown.** `node scripts/token-breakdown.mjs [--runs <n>] [--json]` shows where the tokens of the newest shipped runs went: spend per run and Role, the Lead's spend when a session is recorded, and the share of context from file reads, test output, command output, other tool results and the prompt. It ends with the top sink and a yes or no on a test-output tail hook. Read-only, counts only. Contract: `token-breakdown` v1.
- **Token breakdown report.** The first report covers the last 10 shipped runs. Top sink: the prompt, 38.0% of carried tokens, then command output at 29.3%. Test output is 2.6%, so the test-output tail hook is not worth building. The Lead's spend could be read for 1 of the 10 runs.
- **Test file list.** Set `AICO_TEST_FILES_OUT=<path>` and a run writes the test files that completed, one relative path per line, sorted.
- **Cover mode.** `npm test -- --aico-cover=<dir>` runs no tests. It reads every `*.txt` file list in `<dir>` and prints `missing <file>`, `twice <file> <k>` or `unknown <file>` for each gap, or `cover: <n> files, <m> lists, ok` and exit 0. CI uses it to prove that the four Windows shards together ran every test file exactly once.
- Contract: `test-run` v1.1 (`docs/contracts/test-run.md`).

## [0.35.0] - 2026-11-10

Rollback: node scripts/stable.mjs 0.34.0

### Changed
- **Progress on long commands.** `npm test`, `check.mjs` and `rule-check run` now write progress lines to stderr, each starting with `aico test:`, `aico check:` or `aico rule-check:`. You get a start line (`start, 12 files`), one line per finished item (`3/12 <name> ok` or `fail`: file, phase or check), a heartbeat (`still running <name>, 10.0s`) after 10 s of silence, and an end line `end, <N> ok, <M> fail, <X>s`. Stdout and exit codes are unchanged; library calls stay silent. `npm test` runs through `scripts/test-run.mjs`.
- Role skills (`tdd`, `review`, `verify`) and the `qa` agent tell a Role to use a streaming reporter for long runs, never silence or fully buffer them, and name the output place in `## Did`.
- `spec-check` accepts a v3 run spec at `docs/specs/<ProjectID>~<NN>-<playbook>.md` (destination-spec v1.5).
- `draft-input` accepts a v3 run spec path `docs/specs/<ProjectID>~<NN>-<playbook>.md` for `arg` and `take --for to-spec` (draft-input v1.8).

## [0.34.0] - 2026-11-10

Rollback: node scripts/stable.mjs 0.33.0

### Changed
- **One project, one folder.** `work-folder new` now makes only the nested layout: a project folder `.company/work/<ID>/` with `00-project.md`, and each run as a sub folder `<NN>-<playbook>`. `--project <ID>` adds the next run. `--layout` is refused with `usage`, and nothing is written.
  - `work-folder siblings` writes the `Siblings:` line into `00-project.md` of a nested project. `work-folder branch` accepts a run slug and prints `aico/<ID>`.
  - Old v2, v1.1 and legacy folders stay where they are and stay readable.
  - Contract: `work-folder-name` v3.0 (major).
- **Join an active project.** When you start a Playbook by hand while a project is active, one form asks first: join that project (up to 3 shown, join first) or start a new one. With no active project there is no form. A hand-over to the next Playbook ends with `project: <ProjectID>` and joins the same project with no form; an unknown or inactive ID is ignored and a new project starts. Contract: `draft-input` v1.7 (minor) reads that last line and adds `take --project`.
- **Run state sees nested runs.** `run-state list` and `active` now include runs inside a project folder, so their slugs can hold one `/` (`<ID>/<NN>-<playbook>`). Contract: `run-state` v2.0 (major).
- **Project cards on the dashboard.** A nested project shows as one card with its description and its runs; open a run from the card's drawer. Old runs keep their own cards. Contract: `dashboard` v2.0 (major).
- Many other Contracts got a minor bump so they accept nested run slugs; v2, v1.1 and legacy names behave as before.

## [0.33.0] - 2026-11-09

Rollback: node scripts/stable.mjs 0.32.0

### New
- **One Project One Folder, run 1 of 2. Nothing changes for you yet.** Every Playbook still makes the same folders, IDs and branches as in 0.32.0. This run adds the building blocks; run 2 wires them in. Until then you see no difference.
  - `work-folder new --layout v3` is opt-in. It builds a project folder with each run nested inside it, instead of a sibling `<ID>-HH.MM.SS` folder. No Playbook passes the flag.
  - `run-state` accepts nested run slugs, and `run-state projects --json` lists projects with their runs. `list` and `active` output is unchanged.
  - A `join-project` reference text (`skills/pipeline/references/join-project.md`) describes the "join project or start new" form. No Playbook cites it, so it never shows.
  - Contracts: `work-folder-name` v2.1 and `run-state` v1.10. Both are additive minors.

### Improved
- Old folders (v1.1, legacy, v2) stay where they are and stay readable.
- `run-state` only reads `.company/work` when it is the real folder under the project root, not a link that points elsewhere.

## [0.32.0] - 2026-11-09

Rollback: node scripts/stable.mjs 0.29.0

### New
- **Project IDs.** Each project gets one ID, `P<yyyymmdd>.<nnnnnn>` (for example `P20261108.000001`), counted per day from the folders on disk. Tickets are `<ID>-T<n>`, a bare `T<n>` is refused. Each run (draft, build, fix) gets a folder `<ID>-HH.MM.SS`, and each project gets one branch `aico/<ID>`. A one-line description of the project goes in `00-summary.md` in the run folder.

### Improved
- Existing work folders and branches keep their old names and stay readable. Nothing is renamed.

## [0.31.0] - 2026-11-08

Rollback: node scripts/stable.mjs 0.29.0

### New
- **Wayfinder map.** A short decision map for work that spans sessions, kept in `.company/wayfinder/`. `wayfinder check <file>` validates its shape and pointers. The planning skill points to the format.

## [0.30.2] - 2026-11-08

Rollback: node scripts/stable.mjs 0.29.0

### Fixed
- **`plan-tasks` contract note.** The fix note now quotes the full old refusal line. A regression test pins the full line.

## [0.30.1] - 2026-11-08

Rollback: node scripts/stable.mjs 0.29.0

### Fixed
- **`plan-tasks` invalid-files refusal.** A task with invalid `Files:` now gets its own refusal line instead of the QA-overlap wording. Count and exit code are unchanged. The `plan-tasks` contract note names both lines.
- **Builder Never line.** The QA-first instruction moved out of the builder Never clause and merged into one line.
- **Feedback skill** cites `token-ledger` v1.10 for `qa-first-report`.
- **`step-times` bound and deadline.** The test pins the bound and the deadline, and checks the refusal line exactly.
- **Test tidy.** Spacing fixed and an unused helper removed in the new tests.

## [0.30.0] - 2026-11-08

Rollback: node scripts/stable.mjs 0.29.0

### Changed
- **QA writes the tests first in every feature run.** The Lead passes `--qa-first` to `plan-tasks check` and `begin` at every tier, with no opt-out. Fix runs are unchanged. A build task needs a QA task it depends on, and one QA task owns each test file. `plan-tasks` checks both and refuses `done` for a task whose changes include a QA-owned path. `ship` records `qa` on each run, and `ledger qa-first-report` prints the median Fix rounds before and after. Contracts: `plan-tasks` v1.7, `token-ledger` v1.10.

## [0.29.0] - 2026-11-07

Rollback: node scripts/stable.mjs 0.28.0

### Added
- **Skills tab and `/aico:add-skill`.** Each Role gets up to 5 third-party skills, chosen on the Skills tab of `/aico:settings` from a catalog. `/aico:add-skill` adds a skill to your own list, `~/.mcsparrow/3rdpartyskills.json`, in a few form questions. Nothing is installed or run when you add one.
- **Migration.** `/aico:setup` and the run-start form offer to move old `## Skills` and `## Design skills` lines from `.company/project.md` into your list after a form that shows each line.

### Changed
- **Breaking: skills now live in a catalog, not in `project.md`.** `deps/skills.json` is replaced by `deps/3rdpartyskills.json`, and `install-skills design` is gone. Lines under `## Skills` and `## Design skills` in `.company/project.md` are no longer read. To keep them, run `/aico:setup` and pick Migrate; protected Roles are never offered, so skills meant only for them are not migrated. Until you migrate, those skills are not used.
- **Clone consequence.** A project selects skills by name only. A clone carries those names but not the skill folders or your list, so each name reads `missing` or `not found` until you install it on your machine, and a name that is not in your list is ignored.
- **One Install or Skip per skill.** The install form asks per skill, and a Skip leaves out only that skill.
- **Editor gets the Skill tool.**
- **The `Design skills:` dispatch line is now `Role skills:`.** It lists the skills chosen for the Role; the Role loads each one.
- Contracts: `skill-catalog` v1, `skills-manifest` v4.0, `dispatch-prompt` v5.0, `skill-recommendation` v2.0, `research-report` v2.0, `design-skills-section` v2.0, `skills-section` v2.0.

## [0.28.0] - 2026-11-06

Rollback: node scripts/stable.mjs 0.27.0

### Added
- **Architect gets the Edit tool.** The architect can change a plan or spec in place.

### Changed
- **One plan review, only for Contract majors.** The plan review runs once, with no re-check, and only when a Contract major is bumped. `plan-review majors` reads `<name> v1.2 → v2.0` (with the arrow) and skips a major written without it. Each `[security]` plan row gets a CEO form before builders.
- **The over-cap check Step runs only for blockers or changed code.** Whether the work holds "code" is a Lead judgement. An over-cap reviewer Handoff with no Blocking rows can close a review.
- **`aico:grill` is removed and `aico:grilling` is renamed to `aico:grill`.** `/aico:grilling` no longer exists; use `/aico:grill`.
- Contracts: `skills-manifest` v3.0, `company-type` v2.0, `idea-flow` v2.0, `lead-handoff` v2.0.

### Fixed
- **Skill audit bugs (PR #56).** Wrong references and text bugs in skills are fixed, argument hints are quoted, bug reports are read as data, and the env write guard refuses on git errors and no longer reads env files.
- **`gh secret set` fix.** The secret is no longer put where it can leak.
- **Impeccable install warning.** The plugin warns about the impeccable install and no longer runs the installer itself.

## [0.27.0] - 2026-11-04

Rollback: node scripts/stable.mjs 0.26.2

### Added
- **`/aico:dashboard`.** A read-only local board of all runs with a drawer per run. Each start makes a new link; `--lan` makes run data readable on the local network over plain HTTP. Pull request links call github.com when a drawer opens.

## [0.26.2] - 2026-11-04

Rollback: node scripts/stable.mjs 0.26.1

### Added
- **Session hand-off.** `aico:handoff` can write a summary for a fresh agent to the OS temp folder, on request, with a "suggested skills" section.
- **A guide to choosing models for your Roles.** `documentation/concepts/model-choice.md` has a new section, "Choosing models for your Roles": the shipped Opus/Sonnet split, when to raise a builder's effort, when to set one Role to `opus` in `.company/settings.json`, and when to lower effort.

### Changed
- **Handoffs link instead of repeat, and redact.** Role Handoffs must not duplicate specs, plans, ADRs, issues, commits or diffs, and must redact secrets and personal data.
- **Lead hand-over starts lean.** A Lead started from a hand-over boots from the new `skills/pipeline/references/lead-resume.md` (state lines, newest Handoff, next Step) instead of loading the full hand-over rules, so a fresh Lead stays well under the hand-over point. The new-session line and the `resume` header name that file. Contracts: `lead-handoff` v1.8, `lead-session-mcp` v1.1, `context-guard` (text only, uses `lead-handoff` v1.8).
- **The Lead reading is kept per session.** `lead-context.json` now carries a `session` tag, and a new `SessionStart` hook (`lead-handover start`, for `startup`, `resume` and `clear`) resets the current reading for the new session while the run-wide peak stays. `lead-handover read` adds a `lead session` line after `lead peak`.
- **Docs.** `documentation/start/setup.md` and `documentation/concepts/lead-handover.md` cite the new contract versions.

### Fixed
- **The lead-session MCP server registers from the plugin manifest.** It is now under `mcpServers` in `.claude-plugin/plugin.json`, and the repo-root `.mcp.json` is removed. The 0.26.1 Known issue about the root `.mcp.json` is resolved: Claude Code no longer reads it a second time as a project-scope server, where the `CLAUDE_PLUGIN_ROOT` variable is not expanded and node exited 1. The server is registered once, at plugin scope.
- **The Lead reading no longer drops its peak.** Two writers racing on `lead-context.json` could overwrite a higher peak with a lower one. Writes now take an exclusive lock (`lead-context.lock`, waits up to 500 ms, a stale lock is replaced). A folder or link at the lock name is never waited on, and the peak is not lost. A lock dated more than 30 s ahead is treated as stale for the freeze lock too.
- **A Lead started from a hand-over no longer loops.** A fresh session read the old session's context as its own and handed over again at once; the session tag and the reset above stop that.
- **The file identity re-check is exact on Windows.** `run-state.mjs` (triage record and request reads) and `cost-source.mjs` compared 64-bit file ids as plain numbers, so two different files could look the same on NTFS and a swapped file could pass the check. Both now compare the ids as BigInt. This also fixes a rare failing Windows test run.

## [0.26.1] - 2026-11-03

Rollback: node scripts/stable.mjs 0.26.0

### Added
- **Hard hand-over at 85500 tokens.** Subagents are denied every tool except writing their Handoff. The Lead freezes, and the hook writes the Lead Handoff. Auto-compaction is blocked during a run. ADR 0056.
- **MCP launcher.** `scripts/lead-launch-mcp.mjs` starts the new Lead session on win32 and gives only the command on other systems.
- Contracts: `context-guard` (new), `lead-session-mcp` (new).

### Changed
- Contracts: `lead-handoff` v1.7, `rule-check` v1.4 (480 s suite limit, 16 MiB output).

### Known issues
- The repo-root `.mcp.json` fails as a project-scope server because `${CLAUDE_PLUGIN_ROOT}` is not expanded there. It works at plugin scope.
- The `node-test` timeout in the pre-filter comes from the installed 0.26.0 plugin and clears once this release is installed.
- Open nits: R-16 raw newlines at `scripts/context-guard.mjs:211-213` and `:221-222`; R-17 no control-byte test; R-18 header form of `scripts/lead-launch-mcp.mjs`; R-22 `skills/pipeline/SKILL.md:72` should give the pre-filter call a 600000 ms Bash timeout; R-24 `rule-check.md:31` says "error code" but also covers `cannot find the program` and `signal`.

## [0.26.0] - 2026-11-02

Rollback: node scripts/stable.mjs 0.25.0

### Added
- **Plan approval refuses hidden characters.** `ticket-approval` stops with exit 1 `plan line <n> holds an invisible or control character (a visible emoji can hold one)` when a plan line outside a ticket block holds one (zero-width, bidi, variation selector); it also refuses a ticket block line that trimming trailing spaces would turn into another kind (for example a padded heading). Nothing is changed or written.
- **Context cap enforcement.** Steps now stay under the fixed 95000 cap (handover at 85500) because the plugin checks it, not only the Lead.
  - **No resume.** "Steps are never resumed". While a run is active, `session.send` from the model returns `{ isDelivered: false, reason }` and `agent.spawn` with `resume` returns `{ deny: reason }`. The reason reads `aico: Steps are never resumed; dispatch a fresh Step (next NN) with the old Handoff as input (pipeline §2)`. A failed lint, a CEO answer or a follow-up all go to a fresh Step. Always on, no setting. ADR 0054.
  - **Over-cap Steps are flagged.** `ledger add` with `ctx_end` above 95000 still writes the record, then prints `over cap: <kind> <id> <role> ctx_end <n> > 95000` and exits 4. The Lead treats that as a failed Step and a fresh, smaller Step re-checks the work. An over-cap reviewer Handoff never closes a review.
  - **Ledger report.** The text `report` prints `over cap: <count> steps (max <n>)` right after `not reconciled:`, only when a Step went over, and nothing for 0.
  - **Live context in the overview pane.** Each running agent row shows its current context (`62k`, `?` when unknown) and a Lead row. A row past 85500 reads `near cap`, past 95000 `over cap`, in text, not colour alone. While any row is past 85500 the status part reads `W<wave> S<step> <note>`, for example `W3 S12 over cap`. Only the four usage counts are read; a missing or locked transcript shows `?`.
  - **Lead context.** A Stop hook keeps the Lead's reading in `lead-context.json`; `lead-handover read` adds `lead ctx` and `lead peak`, each followed by ` over cap` above 95000.
  - **Large reviews and Fix rounds are grouped.** `step-split review` and `step-split fix` write area groups, one Step each. The dispatch prompt gets the `Review group: <i>/<n> <path>` and `Fix group: <i>/<n> <path>` lines, and a review closes when every group's Handoff is done.
  - **Setup warning.** `lead-handover begin` adds `warning: CLAUDE_CODE_AUTO_COMPACT_WINDOW=98500 not found in env or <settings path>; set it in that file's env block` when the setting is missing. The run continues.
  - Contracts: `token-ledger`, `aico-mods`, `lead-handoff` and `dispatch-prompt` bump additively; `step-split` v1 is new.
- **A clearer-writing pass in the writing skill.** `aico:writing` now holds aico's own pass for plain, specific prose: word and phrase tells, structure tells, rewrite steps, when to run the scanner and how to use the voice profile. It no longer points to an outside skill. The pass is about clearer writing for the reader.
- **A prose scanner.** `scripts/slop-scan.mjs` reports word, phrase and structure tells in `.md`, `.markdown` and `.txt` files, with the line and rule id of each, and a closing line `slop-scan: <t> tells, <w> words, <r> per 1000 words`. Usage: `slop-scan [--json] <path>…`. It only reports: it never rewrites a file, and tells never fail a ship or a CI run. Exit 0 means every input was scanned, with or without tells; 1 means an input could not be fully scanned (`ERROR <path>: <reason>` on stderr); 2 is bad usage. Node built-ins only, no network. Contract `slop-scan` v1 (new).
- **A voice profile learned fresh each run.** `scripts/voice-profile.mjs` reads `README.md` and the `.md` files under `documentation/` (else `docs/`) and prints sentence length, person, tone, preferred terms and avoided terms. It holds style features only, no names or quotes, writes nothing to disk, and never reads `.company/`, transcripts or Handoffs. With no doc text it says so and uses the project voice line, passed in as `--voice-line`. Contract `voice-profile` v1 (new).
- **Setup offers to remove the retired skill.** When the third-party writing clean-up skill is still installed, setup lists it as retired and asks. The CEO picks it; nothing is removed without that pick, and a setup run with nobody to ask removes nothing. `skills-manifest` v2.3 (additive) adds `retiredSkills(manifest, releasesDir)`, `--retired` and `--remove <name>` (with `--dry-run`). Where removal can't run, the command is printed for the CEO to run.

### Changed
- **Skill installs and removals run with telemetry off, from a folder aico owns.** Pinned installs at project scope no longer run from your project folder. `--remove` also runs with telemetry off. `skills-manifest` v2.4 (not additive).
- **Behaviour change: a manifest command such as `impeccable` is no longer run at project scope.** Setup prints `manual <cmd>` and a warning to run it only in a repo you trust. It is not counted as failed, and the run exits 0. Pinned CLI installs still run beside it. Run the command yourself if you want it. User scope is unchanged.
- **Behaviour change: the plan sections are approved as one form item.** A build plan keeps the other plan sections (title, Base commit, Decided lines and any further sections), and the CEO approves them together as item `S0`, last in the ticket form. An in-flight flow is asked once more: `tickets` prints `ask S0 new`, and `build-plan` refuses (`refused: the plan sections (S0) are not approved`, nothing written) until `ticket <slug> S0 approve` runs. A section edited after approval is asked again. S0 cannot be parked. `ticket-approval` v1.4.

### Fixed
- **`step-split fix` keeps different findings on one line.** Findings that share a line are no longer merged or dropped.
- **`draft-input stale` accepts folder names with spaces.**

### Removed
- **The third-party writing clean-up skill is no longer a dependency.** It is gone from the skills manifest, setup, docs and tests. Shipped release records for 0.20.0 to 0.25.0 keep their old entries.

### Security
- **A work folder typed in the wrong letter case is refused.** Every script that takes a work folder name or path now checks `.company`, `work`, the folder and the file against the directory entries and prints `refused: wrong letter case` (the refusal form and exit code each script already uses) before it reads or writes anything. Before, win32 and darwin accepted `.company/work/2026-10-31 23.56 - draft input folder case draft` for the real folder, and the real-path compare ignored case. A name missing in every case keeps its old refusal. ADR 0053.
- **Contract versions for the exact letter case** (each is additive; an exact spelling behaves as before):
  - `cited-report` v1.2, `destination-spec` v1.3, `draft-input` v1.4, `drift-report` v1.2, `grill-file` v1.3, `handoff` v2.2, `idea-flow` v1.3.
  - `lead-handoff` v1.5, `plan-check` v1.4, `plan-review` v1.2, `plan-tasks` v1.6, `reflect` v1.2, `reprompt` v2.3, `review-loop` v1.2.
  - `rule-check` v1.3, `run-guard` v1.2, `run-state` v1.7, `skill-recommendation` v1.2, `skillspector-scan` v1.2, `ticket-approval` v1.2.
  - `tier-sets` v1.4, `token-ledger` v1.7, `work-folder-name` v1.1 (new export `exactWorkPath`), `worktree` v1.2.

## [0.25.0] - 2026-10-31

Rollback: node scripts/stable.mjs 0.24.0

### Added
- **Work folders get date and topic names.** Every Playbook now makes its run folder with `work-folder new`, named `YYYY-MM-DD HH.MM - Topic` in local start time (for example `2026-10-30 23.45 - Login Redesign`), so `.company/work/` scans by date and topic like the roadmap and research files. A Topic is ASCII letters and digits, single spaces or hyphens, at most 60 characters and 5 words, Title Case; one that fails falls back to the Playbook name with no repair. Helper folders add one word (`Build` or `Draft`) on top of that cap. A name already taken in the same minute gets a number 2 to 9 and the old folder is untouched. Every script, mod and Playbook reads both forms: existing folders with a lowercase slug keep working and are never renamed or moved. Branches and worktrees use a derived branch id (`aico/2026-10-30-2345-login-redesign`), because a git ref cannot hold a space. Names are single-quoted on every shell line. Contract `work-folder-name` v1 (new), ADR 0051.
- **`lead-handover read` prints the recorded base and tier.** Four lines follow `running:`: `base-commit`, `risk-tier`, `tier-path` and `tier-set`, from the Lead's records only; a value that is not recorded says `unknown`. The rule to use only the recorded base after a hand-over now applies to every run, not only feature and fix. Contract `lead-handoff` v1.3.

### Changed
- **Contract versions for the work folder names** (each is additive; a legacy slug behaves as before):
  - `aico-mods` v1.5, `cited-report` v1.1, `destination-spec` v1.2, `dispatch-prompt` v4.3, `draft-input` v1.2, `drift-report` v1.1.
  - `grill-file` v1.2, `handoff` v2.1, `idea-flow` v1.2, `lead-handoff` v1.4 (the `resume` line prints the name single-quoted), `plan-check` v1.3, `plan-review` v1.1.
  - `plan-tasks` v1.4, `plugin-root` v1.1, `reflect` v1.1, `release` v1.2, `reprompt` v2.1 (a reprompt run is the one `reprompt-check` recorded, never one a name shape decides), `review-depth` v1.2.
  - `review-loop` v1.1, `rule-check` v1.2, `run-guard` v1.1, `run-state` v1.6, `skill-recommendation` v1.1, `skillspector-scan` v1.1.
  - `step-times` v1.1, `ticket-approval` v1.1, `tier-sets` v1.3, `token-ledger` v1.6, `worktree` v1.1.
- **Rule `proj.M-SEC8` is widened.** The run name of an `## Exceptions` line is a work folder name that `isWorkFolder` of `work-folder-name` v1 accepts (new name or legacy slug), equal byte for byte to the run folder name; a forged, case-changed or look-alike name is no exception.
- **One home for the name check.** `mods/lib/work-folder.mjs` is the only place that checks, builds or maps a work folder name; `scripts/work-folder-guard.test.mjs` fails on a second copy of the old pattern, on an unquoted placeholder on a skill or agent shell line, and on a `work-folder new` call whose `--topic` is not `file` or `none`.

### Fixed
- **`reprompt` no longer fails on a big plugin tree or on its own run log.** A tree over the check limit used to end the run with `refused: tree too large` and no way on; now `snap` exits 4 and the Lead asks once: **Walk less** (in the plugin cache, only the active plugin versions are checked) or **Raise the limit** (up to 100,000 entries and 16 MiB of git output, a fixed 2x bound), and the pick holds for the session. And the check no longer reports the run's own `run-state.jsonl` as a changed file; other runs' logs and look-alike names are still flagged. Contract `reprompt` v2.2, ADR 0052.
- **The spec draft takes the reprompt prompt file whole.** `to-spec` now reads `.company/work/<name>/prompt.md` (at most 16 KiB) as the idea text, and the idea route hands it the path, never the body. Typed argument refusals say why: `argument too large` or `argument has a line break or control character`. Contract `draft-input` v1.3.
- **The fix Playbook runs `plan-tasks` on the drafted copy.** `plan-tasks check` and `begin` now accept `input-fix.md` (exact name, every record read too), and fix step 2 runs both on it with `--cap` and `--mode sequential`, so no Step makes a `plan.md` copy by hand. Contract `plan-tasks` v1.5.

## [0.24.0] - 2026-10-30

Rollback: node scripts/stable.mjs 0.23.0

### Added
- **`aico:wizard`.** DevOps hands the CEO manual steps (dashboards, credentials, CI secrets) as a bash wizard built from `skills/wizard/template.sh`: one stage at a time, hidden secret entry, `.env` upserts, `gh secret` writes, a confirm before anything irreversible.

### Changed
- **No `mattpocock-skills` dependency.** aico no longer installs or names the `mattpocock-skills` plugin; only `superpowers` stays a dependency. `aico:tdd` now carries what a good test is, implementation-coupled tests and mocking at system boundaries; `aico:debugging` carries the full loop-first diagnosis (feedback loop, minimise, ranked falsifiable hypotheses, tagged instrumentation, regression test, cleanup); `aico:sourcing` traces every claim to the source that owns it. The research presence check no longer asks for a plugin skill. Contract `skills-manifest` v2.2.

## [0.23.0] - 2026-10-30

Rollback: node scripts/stable.mjs 0.22.0

### Added
- **Idea and bug flow.** `/aico:idea` and `/aico:bug` take a rough idea or a bug report through one route: capture, grill choice, reprompt, then you pick from routes A Water cooler, B Brainstorm, C Research, D Spec and tickets, E Park the idea, ticket forms, and F (build) or G (park tickets in `.company/roadmap/`); Park the idea writes to `.company/ideas/<name>/`. The allowed picks of every form come from `idea-flow options`, never from the Lead's text. The two commands share the route in `skills/idea/references/routes.md` and run each step in the same session. They differ only in the build Playbook: `idea` builds through `/aico:feature`, `bug` through `/aico:fix`. Contract `idea-flow` v1.1 (new), ADR 0048. Outside a software company the flow offers no Spec and tickets and no Build: the routes are Water cooler, Brainstorm, Research and Park the idea; after Research the form is Park the idea / Stop.
- **Route F records the build pick after the plan exists.** Build tickets are written to `.company/work/<slug>-build/plan.md` first; only when `ticket-approval build-plan` has built it does the flow `pick` F and go on to triage and the build. If an earlier session already built the plan, the flow stops and tells you to archive the folder (never deletes it) and `resume`. The one build run takes all approved tickets.
- **Three grill commands.** `/aico:grilling`, `/aico:grill-me` and `/aico:grill-with-docs` interview you about a plan, one question at a time. `grilling` looks up repo facts and asks the rest; `grill-me` asks every branch and looks nothing up; `grill-with-docs` searches `docs/`, `GLOSSARY.md` and `docs/adr/` first, cites a doc for each closed branch and proposes GLOSSARY and ADR lines (no web search). `/aico:grill` is unchanged. Contract `grill-file` v1.1 (additive).
- **Ticket approval.** Each ticket is approved once. Its hash is the first 12 hex of SHA-256 over its task block; a ticket changed after approval is asked again, and `park-ticket` writes a roadmap file. The record is `.company/work/<slug>/tickets.jsonl`; no Gate reads it. Contract `ticket-approval` v1 (new).
- **Automatic Lead hand-over.** Two hooks keep a long Lead session going without a manual clear. A PreCompact hook writes the Lead Handoff `lead-handoff-<n>.md` from the run records (it reads token counts from the local transcript and stores none of its text; with a Step running and tokens below the cap it exits 2 and compaction is retried on the next turn). A SessionStart hook with source `compact` injects the newest Lead Handoff after compaction. There is no PostToolUse hook. Contract `lead-handoff` v1.2 (new), ADR 0049.
- **`lead-handover base <slug> <id>`.** The Lead runs this once at Step 01 to record the run's base commit and tier, so the next dispatches after a hand-over use the recorded base. Contract `lead-handoff` v1.2 (docs/contracts/lead-handoff.md).
- **One-time setup for the hand-over.** Add `"CLAUDE_CODE_AUTO_COMPACT_WINDOW": "98500"` to the `env` block of `~/.claude/settings.json` and restart Claude Code. See [setup](documentation/start/setup.md). Without it Claude Code compacts at its own point, not after the Lead has saved its state.
- **Idea-to-ship guide.** A new `documentation/start/idea-to-ship.md` walks the routes Water cooler, Brainstorm, Research, Spec and tickets, Park the idea, Build and Park tickets with a worked example. `documentation/commands/` and `documentation/concepts/` are rewritten in plain language; the glossary gains Idea flow, Ticket approval and Lead Handoff. The CEO-only list grows from ten to fifteen commands (`idea`, `bug`, `grilling`, `grill-me`, `grill-with-docs` added; `idea` and the three grill commands are in every company type, `bug` in `software` only). Contract `company-type` v1.7 (additive).

### Changed
- **Feature and fix no longer have a Brief or Plan Gate (breaking for runs you expect to pause).** `/aico:feature` and `/aico:fix` run from intake to build without stopping; the Ship Gate always runs and is now the only Gate, direct calls included. Fix also loses its Core or Contract Plan Gate pause. What the two Gates showed goes to the Ship Gate summary: Core and Contract changes, Art direction, plan-tasks waves, plan-check result, plan review block, spike results, the prototype answer, stale-path lines and `tickets changed since approval`. A decision that used to wait for a Gate becomes one form when it arises (a `needs-ceo` Handoff, a ruleset rule still rejected after one revision, a `plan-tasks` refusal with Fix / Stop, the prototype question, the GLOSSARY and ADR drafts); script refusals are never bypassed. Other Playbooks keep their Gates. ADR 0050.
- **Documentation by topic.** `documentation/` is now split into folders: `start/` (getting started, setup, idea to ship), `commands/` (one page per command), `concepts/`, `roles/` (one page per Role) and `mods/`. Every page has the same three sections: In short, How it works, Technical details. The old flat pages `commands.md`, `concepts.md`, `roles.md`, `mods.md`, `getting-started.md` and `idea-to-ship.md` are removed, so external links to them break. Help lines now point to `documentation/commands/<name>.md` (Contract `company-type` v1.7, unshipped amendment).
- **One fixed Context cap: `Context cap: 95000 handover 85500`.** Every dispatch carries these values for every Role and tier; the high-tier raise is gone. A missing or malformed cap falls back to the same values (a malformed one still earns the Nit). A Role hands over at 85500 with `status: handover` and starts as a fresh Step of the same Role; it asks the CEO no form and never resumes the old Step. `plan-tasks` `context:` now reads "handed over at 85500, 90% of the fixed 95000 cap". Contracts `dispatch-prompt` v4.2 and `plan-tasks` v1.3 (text fix). ADR 0047.

### Deprecated
- **`pipeline.context_cap` and `roles.<role>.context_cap`.** Still accepted and validated by `aico-settings set`, so old settings files keep working, and reported by `get` with the default 95000, but the pipeline never reads them. The settings page shows the cap as fixed text. Contract `aico-settings` v1.11 (additive). Remove them from your settings at leisure.

### Known issues
- `skills/contracts/SKILL.md` still says approved Core comes from a Plan Gate, so a fix that adds Core may be blocked by the reviewer until the CEO decides.

### Data
- Your idea, bug, grill, ticket and Lead Handoff text is read by the Claude model you configured. The web search tools (WebSearch, WebFetch) run in grilling lookups and in research, and in the Water cooler and Brainstorm routes when a Role that holds them (market-researcher, tech-researcher, design-researcher, skill-researcher, senior-engineer or vuln-scanner) joins; those two routes do not forbid it, and a request can carry words from the idea. No other recipient. `grill-me` and `grill-with-docs` search nothing online. Everything else is local files under `.company/work/<slug>/`, `.company/draft-input-arg-*.txt`, `.company/ideas/<name>/` and `.company/roadmap/`. aico sets no ignore rule. Nothing is pushed or published.

## [0.22.0] - 2026-10-30

Rollback: node scripts/stable.mjs 0.21.0

### Added
- **Grill, spec and tickets.** Three commands you start yourself: `/aico:grill` interviews you one question at a time and saves `grill.md`; `/aico:to-spec` writes a spec draft (`version: pending`, never committed or stamped); `/aico:to-tickets` splits a spec or brief into a task plan. `grill` is in all four company types, the other two in `software` only. The CEO-only list is now ten commands. Contracts `grill-file` v1 and `draft-input` v1 (new), `destination-spec` v1.1 and `company-type` v1.6 (additive).
- **Feature runs take a draft.** `/aico:feature` accepts a `grill.md`, `spec.md` or `plan.md` file as its argument and works from a copy under a new task name. A plan draft is checked against the repository at the Plan Gate: a gone or newly existing path is Blocking, a changed path is shown to the Architect. Every other argument starts a run as before.
- Drafts live in `.company/work/<slug>/` and the one-shot argument file is `.company/draft-input-arg-<for>.txt`. aico never commits them. They stay out of git only if your product ignores `.company/`, which you should add to its `.gitignore` (aico does not set it up). The AI model that runs the command reads their text, and grill may run web searches built from the idea; there is no other recipient. An erasure request overrides the archive rule (the CEO decides). The argument file is removed once read.

## [0.21.0] - 2026-10-30

Rollback: node scripts/stable.mjs 0.20.0

Planned release: 0.21.0.

### Breaking
- **Contests need evidence (breaking).** `handoff` v2.0 changes three things a v1.2 producer could do. A `## Contested` line without `— evidence:` that is not an escalation is an ERROR, does not count as the finding's one contest, and the finding stays Blocking. An `## Exceptions` line in `.company/standards.md` that names no run is not applied (one warning), and a line dated before the run's latest `start` is not applied. A Handoff whose `contracts:` names `handoff` v1.x fails the cite check. Roles now write `contracts: [handoff v2.0]`. See [Migration from v1.2](docs/contracts/handoff.md#migration-from-v12) for how to move a run you started on 0.20.x and how to rewrite an exception.
- **Questions carry a reason (breaking: `reprompt` v2.0, `brainstorm-reply` v2.0).** A reprompt question line must end `— why: <reason>`. A brainstorm `Q` line must end `| why: <reason>`. A line without it is malformed. The reprompter and the brainstorm Roles ship in this release and write it.
- **Lessons carry a class and a target (breaking: `lessons` v2.0).** `lessons accept` refuses a lesson without `--class mechanical|judgement` and a `--target`. Lessons already stored stay readable and are never rewritten.

### Added
- **Fresh reviewer.** A 36th Role, Fenna (`fresh-reviewer`, Opus, high effort, never edits code). Before the Plan Gate it reads the plan as a newcomer, writes the plan in its own words, then lists what the text alone does not make clear, and only then reads the Architect's Handoff. The Plan Gate shows its paraphrase and findings. One Architect revision and one re-check at most; no new Gate. A finding that the paraphrase differs from the plan's intent is tagged `[comprehension]`, can only be fixed by changing the text and cannot be contested. Contracts `plan-review` v1 (new), `role-names` v1.4, `company-type` v1.5, `dispatch-prompt` v4.1, `tier-sets` v1.2 (additive). `fresh-reviewer` is the sixth protected Role and never runs below Opus.
- **Second reviewer (off by default).** At high risk with `pipeline.second_reviewer` `on`, the fresh reviewer also reviews the code beside the Code Reviewer. It never reads the brief or the builders' notes, never runs a third time, and stays on a Claude model: `pipeline.second_reviewer_model` is `default` or a model at or above the Code Reviewer's floor. Both settings are user level only. When the two reviewers disagree on a finding, it stays Blocking and the Ship Gate lists the disagreement. Contract `aico-settings` v1.10 (additive).
- **Evidence, escalation and rulings.** A contest cites 1 to 3 files, lines or test names the reviewer can read. If the evidence is a CEO decision or an outside fact, the builder escalates, and the finding goes to you at the next Gate. Only your own answer closes it, and it is written to `rulings.md`. States `escalated`, `upheld`, `overruled`. `handoff-lint --applied` prints every ruling and exception on file for you to confirm at each Gate. Contract `handoff` v2.0.
- **Reviews that fail are not clean.** A review Step that crashes, writes no Handoff or fails the lint is retried once, then recorded as `not run`; it shows at the Ship Gate and never counts as zero findings. A `not run` security, pentest or vulnerability lane is a Blocking Ship Gate line. Contract `review-loop` v1 (new).
- **Churn stops Fix rounds.** If a Fix round's change is followed by a new Blocking finding on the same lines, the Lead stops the Fix rounds and escalates to you with both findings. The `pipeline.fix_rounds` limit is unchanged.
- **Review evals.** Five seeded plan flaws and two seeded code flaws (one of them a tautological test) are scored with `plan-review.mjs score`; the Gate Report shows `plan review eval` and `code review eval`. They never block a release. Contract `release` v1.1 (additive).
- **Drift report.** `/aico:maintain drift` has the Architect compare a few Contracts with the code and write one dated report: missing feature, incomplete model, logic shortcut or architectural divergence, each with the doc line and code line. It blocks nothing. Without `drift` no drift Step runs. Contract `drift-report` v1 (new).
- **Right-sized plan tasks.** Each plan task carries a `context:` estimate that must fit under the Role's handover point, a `slice:` that names a behaviour a user could see from trigger to result (not a layer such as "data" or "API"), and `seams:`, the places tests attach. `plan-tasks check --handover` reports ERROR on a task that is too big, sliced by layer or without seams. Builders test at those seams, one slice at a time. Contract `plan-tasks` v1.3 (additive).
- **No tautological tests.** A test that asserts its own setup or mocks the unit under test is a Blocking `[test]` finding in review.
- **Recommended answers, early stop.** Every question to you shows a recommended answer with a one-line reason. A reprompt or brainstorm round stops asking as soon as no open question would change the result ("No open question left"); `question_rounds` stays the upper bound.
- **Lesson classes.** A lesson is `mechanical` (it proposes a script, lint or test check) or `judgement` (it goes to the ruleset or the review skill). Lessons never go to `CLAUDE.md`, `AGENTS.md` or an agent prompt. `lessons lint` checks the file.
- **Research inputs.** You can name an earlier research report as input. Roles cite it with its date and re-check or mark `(unverified)` any verdict taken from it.
- **Prototype, glossary and ADR drafts at the Brief Gate.** The Product Manager can ask one design question; you pick Run it or Skip. Run it answers the question on a throwaway branch, the Plan Gate shows the answer, and nothing from the prototype ships. The Brief Gate also lists proposed `GLOSSARY.md` entries and ADR drafts, written after you approve; a product with no `GLOSSARY.md` gets one only if you say yes.
- **Destination spec.** After the writer, the Product Manager writes `docs/specs/<slug>.md` (problem, solution, user stories, decisions, testing decisions, out of scope) with no file paths and no code blocks. `spec-check` checks it and stamps the version and date after you approve. Client projects keep it in the handoff package unless `spec_in_repo: yes`. Contract `destination-spec` v1 (new).
- **Worktrees (off by default).** With `pipeline.worktrees` `on`, parallel dispatch and a cap above 1, each builder task of a wave of two or more runs in its own git worktree in `<repo>.aico-wt`, and the Lead merges the branches in plan order, then runs the full suite once. A conflict is a Blocking finding for the owning Roles; nothing is resolved by dropping a side. Worktrees are cleaned up after ship, block or abort, and any unmerged work is saved as a patch first. Allow the folder in `permissions.additionalDirectories` first. Contracts `worktree` v1 (new), `plan-tasks` v1.3.
- **Ship Gate guardrail lines.** Two lines show how many paths were swept across tasks and how many Steps handed over. A prototype commit in the run branch is a Blocking Ship Gate line. They never block otherwise. Contract `run-guard` v1 (new).
- **Version on the status line and the ready toast.** The mods status line starts with `v<x.y.z>` and the toast reads `aico <x.y.z> mods ready: …`. Contract `aico-mods` v1.4 (additive).

### Changed
- The settings page has rows for Second reviewer, Second reviewer model and Worktrees. The Short path hint now lists the plan review among what a short path skips.
- The model floor file holds six protected Roles.
- Rollback: set `pipeline.second_reviewer` and `pipeline.worktrees` to `off` in `/aico:settings`. The plan review has no setting; `pipeline.short_path` `on` skips it for low-risk work.

### Fixed
- **Re-begin after a Fix round.** `plan-tasks.mjs begin` now starts a new segment at round 0, so plan tasks left pending when a Fix round started are offered again by `next`, `lines` and `brief`. Before, the record stayed in the Fix round and those tasks could only be dispatched by hand, without a task brief. A `round` event now starts its round with an empty done list, since a round number can repeat after a re-begin. Contract `plan-tasks` v1.1 (fix note; record format unchanged).

## [0.20.0] - 2026-10-29

Rollback: node scripts/stable.mjs 0.19.1

### Added
- **Hook Gate.** `plan_check.policy` `block`: the scripts refuse the Plan Gate record, the build start and every task start while the plan has open decisions. A project can raise the policy to `block` but never lower a user `block`. Under `warn` and `off` nothing changes. Contracts `plan-check` v1.2, `plan-tasks` v1.2, `run-state` v1.5, `aico-settings` v1.9 (additive).
- **Judging diff.** Reviewers get the diff from the full base commit (40 or 64 hex) to the run branch. A git grafts file stops every judging check. Binary is decided by file content; a binary file outside the fixed type list in a text path blocks until fixed or excepted by you; binary-marked text files are shown through `rule-check text`. Contracts `tier-sets` v1.1, `rule-check` v1.1, `review-depth` v1.1, `dispatch-prompt` v4.0.
- **Contested findings and receipts.** Every reviewer finding has an ID `<NN>-<role>:R-<n>` and can be contested; a security finding never closes by contest. `token-ledger` gets a `receipt` command. Contracts `handoff` v1.2 (additive), `token-ledger` v1.5.
- **Cost from telemetry.** The scorecard shows a cost segment only when one is recorded in your OpenTelemetry export file. It is Claude Code's approximate cost, not a bill. Contract `cost-source` v1. See [concepts](documentation/concepts.md#cost-from-telemetry) for the setup.
- **CEO question pack, never-cited report, first product.** Contracts `cited-report` v1 and `project-init` v1.
- **Releases.** An SBOM, a `Rollback:` line and a Gate Report per release. Contract `release` v1.
- **Other new Contracts.** `qa-timing`, `step-times`, `contract-index`, `plugin-root`; `rule-pack` v1.2.
- **SECURITY.md** with private vulnerability reporting.

### Changed
- **Names only for the CEO.** A Role gets no `Name:` line (breaking: `dispatch-prompt` v4.0) and writes its Role id in its byline. Names show only to you. Brainstorm files store Role ids (`brainstorm-file` v2.2, `role-names` v1.3, `reprompt` v1.2).
- The documentation lists the checks' residual risks under Residual risks in `documentation/concepts.md`.

## [0.19.1] - 2026-10-28

### Changed
- **Goldfish builders.** A plan-task builder now gets a task brief instead of the whole plan: `plan-tasks.mjs brief <slug> <id>` writes `.company/work/<slug>/tasks/<id>.md` with the task's own block, the plan's Contract sections, the plan-wide `Decided:` lines and the sections that name the task, and prints one `Task brief:` line for the dispatch. Such a builder still reads the Architect's Handoff, but reads the brief in place of the plan and never opens the full plan; a gap returns `blocked` with `missing plan context`. `U1`, tasks without a plan block and plans with an unclosed fence keep the old route. The brief file is written without following links and its open handle is checked before it is rewritten. Contracts `plan-tasks` v1.1 and `dispatch-prompt` v3.6 (additive).
- **Goldfish first pass for reviewers.** The code reviewer and QA first judge the diff against the brief's acceptance criteria, the plan and its Contracts, and write those findings before they read any builder Handoff. They then add or withdraw findings and name each change. A builder's own claim never closes a first-pass finding.

## [0.19.0] - 2026-10-28

### Added
- **Short path for low-risk work.** For `aico:feature` and `aico:fix`, `scripts/tier-set.mjs` picks the Roles and lanes per tier from the plugin data file `company/tier-sets.json`. At low, a feature skips the persona tester, ruleset research, and the security, compliance and hands-on lanes; a fix skips the security lane. Medium and high keep the full route. `legal` and the accessibility tester stay at every feature tier. Every Gate, the test per acceptance criterion, the fix regression test, the full suite, the reviewer pre-filter and the Handoff lint are unchanged. Contract `tier-sets` v1 (new), ADR 0034.
- **Tier only rises.** The run tier is the highest of the triage tier, any Step's tier and a path check. Contract files, Core paths, `.company/project.md`, `.company/settings.json` and `.company/standards.md`, paths with auth, payment, personal-data or migration names (whole words), and a check that cannot be answered force high. The check reads file names, not content. A short run that is raised shows `add before ship:` and those Roles run before the Ship Gate.
- **Brief Gate options.** For a low feature the form lists what would be skipped and offers Approve, short path (Recommended) or Approve, full path. The short path needs your explicit "Approve, short path"; an auto Brief Gate and a missing choice mean full. Brief, Plan and Ship Gate summaries of feature and fix runs show the path lines.
- **Fix triage record.** `/aico:triage` also records a bug at risk low routed to `aico:fix`, and `triage check --route fix` proves it. Without that record a fix starts at medium. A low fix takes the short path only from that trusted record while `gates.brief` is `ask`. Contracts `run-state` v1.4 and `company-type` v1.4 (additive).
- **Short path setting.** `pipeline.short_path`, `on` or `off`, default `on`, with a row on the settings page. A project can only turn it off; off wins. Contract `aico-settings` v1.8 (additive).
- **Run record.** `.company/work/<slug>/tier-path.jsonl` holds enums, whole numbers, a commit sha and UTC times. The ledger gets `meta.pb`, `meta.sets`, `ship.path` and `ship.raised`, and the scorecard shows `path short`. Paths found by the check are shown, not stored. Contract `token-ledger` v1.4 (additive).
- **Low-path verdict.** `/aico:feedback` quotes two lines from `ledger.mjs low-path-verdict` under `## Low path`: `pass`, `fail` or `insufficient (n=<k>)`, for feature and fix. It never blocks a Step or a Gate. The parallel verdict and the plan-check verdict leave short runs out (`plan-check` v1.1, additive).

### Changed
- If the data file is refused, or a script step fails, both Playbooks use the high set. A change never makes a run shorter.
- What a short run skipped is fixed at `begin`. If the data file is refused later or its `rev` changes, the run goes to high and the skipped entries come back.
- The script's git calls ignore replace refs. The base is the full-length commit id of the repository's object format and an ancestor of HEAD; each check uses the Lead's own base, which must equal the recorded one, else the check counts as unanswerable (high).
- Rollback, in order: set `pipeline.short_path` to `off` in `/aico:settings`; then change the data file in a release with a new `rev`.

## [0.18.0] - 2026-10-28

### Added
- **Capped parallel plan Steps.** The Architect marks each plan task with `role`, `files`, `depends-on` and `parallel` lines. `scripts/plan-tasks.mjs` decides which tasks start: only marked tasks run together, tasks that share a path run in plan order, and any other task runs alone with a warning. At most `pipeline.parallel_cap` Steps run at once. The Plan Gate shows a Parallel plan block that never blocks the Gate. Each plan-task Step gets `Task:` and `Files:` lines; a path edited outside `Files:` is counted, and one that belongs to another running task is not committed. Contracts `plan-tasks` v1 (new), `dispatch-prompt` v3.5 (additive), ADR 0033.
- **Parallel cap setting.** `pipeline.parallel_cap`, a whole number from 3 to 5, default 4 (a bad stored value falls back to the level below: your user value, else 4), with a row on the settings page. Dispatch `sequential` overrides it with 1. Contract `aico-settings` v1.7 (additive).
- **Parallel verdict.** `ship` writes one `par` ledger line of four whole numbers (cap, peak, overlap waits, out-of-list paths). `/aico:feedback` quotes one `parallel verdict:` line from `ledger.mjs parallel-verdict`: `pass`, `fail` or `insufficient (n=<k>)`. It never blocks a Step or a Gate. Contract `token-ledger` v1.3 (additive; the model verdict's v0.17 side now ends before 0.18.0).
- **Run record.** `.company/work/<slug>/parallel.jsonl` holds task IDs, repo paths, the plan file name, a plan hash, the cap, the mode and UTC times, with no Handoff, plan or CEO text, and stays with the run's Handoffs.
- **Shared-tree rule.** Roles on a plan-task Step change only the paths in `Files:`, never use `git stash`, and never kill processes by name.

### Changed
- The pipeline rule "Parallel by default" is now a capped rule driven by the script.
- Rollback: on a `fail` verdict set `pipeline.parallel_cap` to 5 in `/aico:settings`; when the cap already is 5, set `pipeline.dispatch` to `sequential`.

## [0.17.0] - 2026-10-28

### Added
- **Model floor.** `company/model-floor.json` holds each Role's v0.16.0 model as its floor and lists the protected Roles: architect, code-reviewer, pentester, security, vuln-scanner. A high-tier run dispatches no Role below its floor, and the `Settings:` line ends with `floor` when the Lead raised the model. A protected Role ignores a lower stored model at every tier, with a warning. Contracts `aico-settings` v1.6, `dispatch-prompt` v3.4 (additive), ADR 0031.
- **Model environment line.** `settings.mjs model-env` prints one line when `CLAUDE_CODE_SUBAGENT_MODEL` or `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` is set, with the Claude Code version and whether the floor is kept or bypassed.
- **Model verdict.** `/aico:feedback` quotes one `model verdict:` line from `ledger.mjs model-verdict`: `pass`, `fail` or `insufficient (n=<k>)`, with the Roles to roll back on `fail`. The `ship` step writes a `meta` record with the plugin version. Contract `token-ledger` v1.2 (additive), ADR 0032. It never blocks a Step or a Gate.
- **Description budget.** `npm run check` estimates agent description size, fails a Role over 400 tokens or a total of 15,000 or more, and prints the total and headroom.
- **Settings page.** Protected Roles show a hint on the Model controls.

### Changed
- **tech-researcher** runs on Sonnet (was Opus). Rollback: set `roles.tech-researcher.model` to `opus` in `/aico:settings`, or install the `stable` v0.16 tag.
- A stored model below a protected Role's floor no longer applies.

## [0.16.0] - 2026-10-28

The Plan Gate lists choices a plan left open.

### Added
- **Plan check.** At each Plan Gate the Lead scans the plan's sections headed Steps, Tasks, Wave, Phase, Fix round, `T<n>` or `M<n>` for `TBD`, `TODO`, `decide later` and open either-or questions, and shows up to 5 rows `file:line | phrase | why` plus `+<k> more`. It is text-only, uses no model and in this version never blocks a Gate. Policy `off`, `warn` (default) or `block`; `block` makes the script exit with an error code on a finding, and the Plan Gate still treats it as `warn`. You can mark warnings as noise in the Plan Gate form. Patterns live in a capped file of at most 10 entries. Contract `plan-check` v1, ADR 0030.
- **`Decided:` lines.** A settled choice gets its own line `Decided: <choice> because <reason>`; the check skips it and counts it. When an open plan choice shows up in review, the reviewer adds an `[open-decision]` Nit; a real bug it caused stays Blocking.
- **Per-run record.** `.company/work/<slug>/plan-check.jsonl` holds counts, enums, the plan file name and times only: no plan text, no phrase, no CEO text. It stays with the run's Handoffs: committed only where the product tracks `.company/work/`, otherwise local. The ledger and Handoff frontmatter are unchanged.
- **Verdict and history scan.** `/aico:feedback` quotes one `plan-check verdict` line: `pass`, `fail` or `insufficient (n=<k>)`, comparing median Fix rounds of check-on runs with earlier runs, plus the waved-off share. The check is not shown to reduce Fix rounds until the verdict says `pass`. `plan-check-verdict.mjs history` scans past plans in the working tree and in git history, read-only, and writes nothing.
- **Settings.** Plan check table on the Pipeline tab: `plan_check.policy` (default `warn`) and `plan_check.runs` (3 to 50, default 5). Contract aico-settings v1.5 (additive).

### Changed
- **Fix rounds count.** The `fix_rounds` in the `ship` record counts Steps before your first Ship Gate answer.

## [0.15.0] - 2026-10-28

Runs get a scorecard, and releases get a safe rollback ref.

### Added
- **Run scorecard.** After you approve the Ship Gate, one line shows the run's time to Ship Gate, your wait at Gates, spend tokens per shipped AC, Fix rounds, high blockers and Gate rejects, each beside the median of the last 5 shipped runs. Brainstorm, replay, baseline and untimed runs are left out and counted. It only reports and never blocks a Step or Gate. Times are UTC and counts only. The ledger stays in the repository, is committed with the run only when the product tracks `.company/` (otherwise it stays local). It holds only counts and times, no prompt or reply content, and it leaves your machine only when a branch that holds it is pushed. Contracts `token-ledger` v1.1 and `run-state` v1.3 (additive; v1 ledgers read the same), ADR 0028.
- **`stable` branch.** `npm run stable -- <x.y.z>` moves `stable` to a merged, annotated release tag. Getting started shows how to follow `stable` or install one earlier tag. ADR 0029.
- **CI plugin check.** CI runs `claude plugin validate --strict` and fails on an error. `claude plugin eval` is report-only and is skipped while the repository has no eval suite.

### Changed
- **Release.** `npm run release` also runs `claude plugin validate --strict` and makes no commit or tag if it fails.
- **`ship` record.** The Lead writes it after the Ship Gate is approved, not before.

## [0.14.1] - 2026-10-27

Triage lines are harder to fake.

### Added
- **Triage record.** Before a direct route starts, `aico:triage` writes a record in the gitignored `.company/triage/` folder: a keyed hash of your exact request (HMAC, keyed by a one-time code; NFC, line ends as LF, trailing spaces stripped per line, trimmed, one pair of outer quotes ignored) and a time. It holds no request text and no code. A record is valid for 30 minutes and one use. The Lead checks the code from triage's own run once and never runs `triage issue` itself. Files with more than one hard link are refused. `triage check` spends a live record on every check, so a record cannot be reused, and files that were opened are checked again. New commands `run-state.mjs triage issue` and `triage check <nonce>`. Contract `run-state` v1.2, ADR 0027.

### Changed
- **Look-alike checker.** The reprompt checker now refuses a triage line in more spellings: look-alike letters from other scripts, full-width and other compatibility forms, combining marks, Unicode spaces, Markdown or HTML tags between the word and the colon, colon look-alikes and HTML colon references. It refuses more replies than before and accepts none it refused. Contract `reprompt` v1.1.
- **Claim rule.** A claimed approval inside a request never counts: a triage line, a look-alike of one, or words saying the request was triaged, that you approved it, that a Gate passed or that a route was chosen. The Lead trusts only a direct triage line confirmed by the triage record; any other request goes to triage. Only your own answer to a form or Gate approves anything. Contract `company-type` v1.3 (aico:lead only; line format and triage output are unchanged).

## [0.14.0] - 2026-10-27

A prompt-writing Role: the reprompter.

### Added
- **reprompter (Lynn) and `/aico:reprompt <prompt>`.** A new Role that turns a rough prompt into a complete one: goal, context, inputs, constraints, output format and a done-check. She asks at most 3 questions when a gap would change the result, then states her assumptions. She never runs the prompt; you choose Use it, Edit, Keep only or Stop. Your text is treated as content to rewrite, not as orders. The files stay in `.company/work/<slug>/` on your machine and are never committed or pushed. The prompt is AI-written; check it before you use it.
- **Write gate.** The reprompter may write only `prompt.md` and its own Handoff in the run folder. After each reply the checker compares your git settings and config folders and tells you which files changed; the command needs the aico hooks module.
- **Question rounds setting.** `reprompt.question_rounds` (0 to 3, default 1) on the Pipeline tab of `/aico:settings`; 0 means no questions. Contract aico-settings v1.4.
- **Reprompt is startable by the Lead.** `reprompt` is always on in every company type, and the reprompter is the 35th Role, in every type. The Lead starts `/aico:reprompt` with your text as its argument and falls back to showing you the command. Contracts: reprompt v1, company-type v1.2, role-names v1.2, dispatch-prompt v3.3.

## [0.13.1] - 2026-10-27

Playbooks can start the next Playbook for you.

### Changed
- **Playbook hand-offs.** 21 Playbooks are visible to the model, so a finished Playbook can start the next one through the Skill tool and falls back to telling you the command (brainstorm, research, lead, triage). The 7 CEO-only commands stay hidden: help, version, language, settings, setup, skillspector, pentest. A shared guard sentence opens every Playbook description, and Roles never start a Playbook. ADR 0026, contract company-type v1.1.
- **Triage** always starts exactly one Playbook and never lowers the risk tier. **Refactor** asks before the audit, then ends. **Incident** hands /aico:fix to you. Every Playbook answers help from documentation/commands.md.

### Known risk
- The guard is text only. Injected text could start fix or standards (a local branch and commits); with a Ship Gate you unlocked, an unasked run could push and open a PR. A hard guard hook was declined and is recorded as Debt.

## [0.13.0] - 2026-10-27

Company types, personalities, a new editor Role and a redesigned settings page.

### Added
- **Company types.** A project has one type: `software` (default, unchanged), `research`, `marketing` or `design`. The type sets which Roles and Playbooks the project has and what "ship" means. `/aico:setup` (argument `type`, or no arguments) asks which type, saves `company_type:` in `.company/project.md` only after you answer, and then offers a skill search for the type (at most 5 picks, each scanned first; nothing installs without your answer). Switching a type later is not supported. For types other than `software`, the Ship Gate summary starts with `Ship means: …` and checks must pass: `claims-cited`, `ai-disclosure`, `asset-licences`, `handoff-package`. Lanes are forced on: legal for research; legal and accessibility for marketing; legal, accessibility and security for design. A command or Role outside the type is refused with the allowed list, and `/aico:help` lists only the type's commands. Contract `company-type` v1, ADR 0022.
- **New Playbooks:** `/aico:report` (research), `/aico:campaign` and `/aico:content` (marketing), `/aico:design` (design).
- **editor (Edith).** A new Role, the 34th. It checks every claim is cited `[S#]` or marked `(unverified)` and blocks with `[spec]`; it never rewrites. It has no Bash and no web access.
- **Personalities.** Each Role has a temperament, a way of talking, a pet topic, and an Intelligence and a Creativity level (`low`, `medium` or `high`). They colour a Role's voice in `/aico:cooler` and `/aico:brainstorm` only, as quoted style data, and never change a verdict, review, Gate or other dispatch. Project values count without an unlock. Text is 1 to 80 characters of letters, digits, spaces and `, . ' - ! ?`; a bad value is ignored with a warning that does not repeat it. Personalities are not in `settings.mjs get`. In a first test the block changed the tone of brainstorm replies without lowering the parse rate; Creativity showed in how far ideas reached, and Intelligence showed little under the 80-word cap. Contracts: `role-names` v1.1, `aico-settings` v1.3, `dispatch-prompt` v3.2, `brainstorm-file` v2.1. ADR 0021.
- **Settings page.** A Personality tab (after Roles), one collapsible card per Role with User and Project fields, an "n of 80 characters" counter, and the sentence the Role is told for each level. A Filter Roles box hides cards by name, Role or department; it never changes what is saved. A refused Save shows "Nothing was saved. Fix n field(s):" at the top with a link to each field.
- **Plan Gates for `/aico:report`, `/aico:campaign` and `/aico:content`.** Report: outline, researcher questions and source plan. Campaign: positioning, channel plan and deliverables. Content: the outline. Each is approved before research or production.
- **Readable company-type output.** `company-type.mjs` prints plain lines by default (`company type:`, `roles:`, `playbooks:`, `work:`, `ship:` and more); `--json` gives JSON. Refusals name the bad input. New `work` key per type and a `pick` command so shared Playbooks reach a stand-in Role. `.company/` and `project.md` are read through links. Contract `company-type` v1, ADR 0023.

### Changed
- **`ai-disclosure` wording (marketing and design).** Legal now states, for each AI-generated public image, video or text, which AI Act art. 50 duty applies and how it is met, or why none applies, plus `deepfake: yes` or `no`; a run with no AI assets states `none`. The legal lane for campaigns and content now also covers testimonials and reviews, advertising labels, price and green claims (Directive (EU) 2024/825, from 27 September 2026) and comparison limits (Directive 2006/114/EC). The design package carries each asset's AI flag, tool, prompt and date, and an ownership note. These checks record Legal's statement; they are not legal advice or a compliance certificate.
- **Personality text rule.** Each word starts with a letter or digit; invisible characters and modifier letters are refused. `role-names` v1.1.
- **Settings page redesign.** New layout, type scale, colours for light and dark mode, tabs, tables and focus styles. Tabs, labels and settings are as before. A refused Save saves nothing and focuses the error summary.
- Role count is 34 in the README, the documentation and `plugin.json`.

## [0.12.0] - 2026-10-27

Skill picks you can trust, a scanner for the skills you already have, and progress bars in the Savvy pane.

### Added
- **skill-researcher (Selin).** A new Role that finds and vets third-party skills for four areas: `stack`, `product-type`, `company-type` and `design`. It recommends at most 5, ranked by fit and evidence. It has no Bash and runs no scanner: the Lead scans each pick in a quarantine folder before you see it, and the Role's own scan claims count for nothing. A critical or high finding, a failed scan or a timeout rejects a pick; with no scanner installed nothing is recommended. You approve the set in one form and confirm the exact install commands in a second. Nothing installs unless both are yes. The install pins the commit that was scanned. The Lead scans only the folder the skills CLI will install, and refuses a commit that is not in the repo (such as a fork commit) and a candidate with a link or submodule. After the install it compares the hash the skills CLI recorded for the skill folder it installed with the hash of the scanned folder, then scans the installed skill again; a mismatch, a missing result or a bad scan stops the run and shows you the removal command. It removes nothing itself. A pick with only a command source cannot be pinned, so it cannot be approved.
- **`/aico:skillspector [--project|--global|--all|<skill-name>] [--no-llm|--claude-cli] [install]`.** With no scope, or more than one, a form asks: Project (Recommended), Global or All. Scans the skills installed in this project or your user folder with NVIDIA SkillSpector and reports pass, findings or error per skill, in `.company/work/<slug>/skillspector-report.md` (names, verdicts and counts only, never skill text). It is read-only: it suggests removal commands and runs none. An error is never shown as safe.
  - **Pinned install.** The install form names the release v2.13.1 and runs two commands, in this order: `uv tool install 'skillspector[mcp] @ git+https://github.com/NVIDIA/skillspector.git@v2.13.1'` and `claude mcp add --scope user skillspector -- skillspector mcp`. Both change your user-scope Claude config. Rollback: `uv tool uninstall skillspector` and `claude mcp remove --scope user skillspector`. It always asks, whatever your Gates say, and aico never installs `uv`. Installing from the unpinned `main` branch would be a supply-chain risk, so it is not offered.
  - **Scan mode setting.** `skillspector.mode` in `/aico:settings` (Skill scan tab) is `no-llm` (default; static rules on your machine, no skill text leaves it; package names, versions and ecosystems from a skill's dependency files go to OSV.dev for a vulnerability lookup, plus the ids of any vulnerabilities found) or `claude_cli` (the OSV.dev lookup also happens). `claude_cli` sends the text of each scanned skill to Anthropic through your `claude` login and counts toward your usage, so it counts only from your user settings and the command says so before it scans. The flags `--no-llm` and `--claude-cli` override it for one run.
- **`## Skills` project section.** Approved `stack`, `product-type` and `company-type` skills are recorded in `.company/project.md` under `## Skills`, one line each. Design skills stay under `## Design skills`. The project template has the new section.
- **Savvy progress bars.** The pane shows `Gates 1/3 [###-----] last: brief` and `Steps 5/8 [#####---]`, with the count first. They are plain ASCII, always show the numbers and fit panes from 10 to 400 columns wide. An unreadable value shows `?` with no bar. A shipped run shows both bars full. The status line is unchanged.
- **Contracts:** `skillspector-scan` v1, `skill-recommendation` v1 and `skills-section` v1 (new); `aico-settings` v1.2 and `aico-mods` v1.1 (additive). ADR 0018.
- README: installation steps and how to change settings.

## [0.11.0] - 2026-10-26

Cheaper brainstorms and cheaper runs. The savings come from reading less (shorter prompts, fewer reads, fewer dispatches). Brainstorm Roles now keep one constant prompt, so it can be cached. No saving percentage is claimed yet.

### Added
- **Mods.** Four add-ons inside Claude Code, all on by default and switched in `/aico:settings` (Mods section); see `documentation/mods.md`. **Savvy** shows run progress. **Cache Tax** shows spend per Step and the cache clock: when the Lead's cache expires, with a note that subagent caches last 5 minutes. **Reflect** checks each Step and the finished run and suggests Lessons; each needs your Accept, and `model` mode (off by default, user level only) spends tokens that are ledgered as `reflect`. **Blast Radius** checks a `git commit` before it runs, through both the `Bash` and `PowerShell` tools: `core: ask`, `security: ask`, `contract: warn` by default; with nobody to ask (plain `claude -p`) it refuses the commit with a reason. The mods share one status line. Terminal is proven; desktop is unverified and shows `unknown` where scripts cannot run.
- **Run-state** (`scripts/run-state.mjs`): the Lead records each run's wave, Gates and end. It never blocks a Step or a Gate.
- **Mod settings** (`mods.*`) with three locks: Reflect `model` is user-level only; a project can only tighten Blast Radius; `security: warn` and switching Blast Radius off need the `security` unlock. There is no keep-warm key.
- **Contracts:** `aico-mods` v1, `run-state` v1, `reflect` v1, `lessons` v1; additive changes to `token-ledger`, `review-depth` and `aico-settings`. ADRs 0015 to 0017.
- **Brainstorm format 2.** New files have `## Summary`, `## Digest`, `## Questions` and `## Rounds`. The digest quotes your answers word for word, lists open threads and keeps a dissent line in the Role's own words. Questions are queued: duplicates merged with votes summed, answered ones never asked again, blocking first. A skipped question records its default as "CEO skipped". Roles can reply to an idea (`@Role on I-2.1: agree | challenge | build-on`), may skip a round, and answer in about 100 words. Each Role gets one constant dispatch prompt for the whole run plus a per-round input file in `.company/brainstorm-input/` (written by the script, removed at Close) with the digest, the questions already asked and answered, and up to five "Others said" headlines with idea IDs. Answered questions are merged, not asked again. The Architect adds an S/M/L estimate per round. Files without `format` open and continue as before and are never rewritten.
- **Crossfire.** In debate mode the sharpest clash is folded into the next round: the challenged Role answers it in its next ideas pass, with no extra dispatch. `brainstorm.debate` is `crossfire` (default) or `full_pass`, which keeps the live pair and the full second pass.
- **Shorter brainstorm replies and input files.** The Lead asks for at most 80, 55 and 40 words (ideas, full, crossfire). The input file drops the digest and shows "Your last ideas" as plain lines without IDs or labels. A reply with a copied idea ID or bullet before a label is accepted, not re-asked.
- **Builder rule slices.** Builders get a per-task file with their rules in `.company/work/<slug>/rules/<task>.md` (`rule-check slices --write`) instead of the full ruleset map.
- **CEO rulings without a question.** A ruling that answers no asked question is stored word for word as its own decision (`decide`), no longer attached to a nearby question. A brainstorm Lead summary that says `Open:` must name a question or open thread, or say `Open: none`.
- **Review Handoffs.** A `read_next` pointer may be `path#heading` with spaces in the heading, and a continued review appends its new findings to the findings file.
- **Film script** (`brainstorm.film_script`, off by default): a separate file written by the script with no model call, every line quoting a stored reply.
- **Max context** (`context_cap`) in `/aico:settings`: global plus per Role, default 150000, minimum 60000. Roles hand over at 80%. High-risk work is never below the default.
- **Token ledger** (`scripts/ledger.mjs`): counts only, per Step and per run, in `.company/ledger/`. One cost line at the Ship Gate; `/aico:feedback` compares the last three runs.
- **Review format** (`pipeline.review_format`: `plain` or `pilot`, default `plain`) in `/aico:settings`. With `pilot`, the code-reviewer and compliance Steps write an `aico-top` block, findings as `ID | file:line | problem | why | fix` rows with stable IDs, and a findings ledger on handover, checked by `scripts/handoff-lint.mjs`. Other Roles are unchanged. Tested on 3 re-reviews each way, both modes pass; `pilot` cost about 5.7k more tokens per re-review than `plain`, and no saving is claimed. Rule slices for builders and search-then-read stay on with `plain`.
- **Tool checks bound by rule ID** (`scripts/rule-check.mjs`, `.company/checks.json`): a failing check becomes a finding the reviewer confirms before it blocks. Rule slices always include every security Must. With `pipeline.review_format: pilot`, a findings ledger, written only near a handover, survives a handover mid-review. Review depth follows the touched paths (`scripts/review-depth.mjs`).
- **Golden Handoffs and a regression set** of past high-tier fixes, both under `npm test`.
- **`npm run release <x.y.z>`**: bumps every version field, rolls this section, runs the checks, makes one local commit and tag. It never pushes.
- **Rule-pack checks** in `scripts/check.mjs --packs <dir>`: a bad format, a pack older than 90 days or a new advisory fails. CI on committed copies fails at 180 days.
- **Contracts:** `handoff` v1.1, `dispatch-prompt` v3.1 (`Context cap:`, `Review depth:`), `aico-settings` v1.1, `brainstorm-file` v2, `brainstorm-reply` v1, `token-ledger` v1, `rule-pack` v1.1, `rule-check` v1, `review-depth` v1. ADRs 0007 to 0012.

### Changed
- **Pipeline dispatches** carry `Context cap:` and, for the code-reviewer, `Review depth:`. `scripts/check.mjs` fails a dispatch block without `Context cap:`. No Playbook is exempt: research prompts carry it too; only brainstorm and cooler, which write no Handoff, have no such line.
- The commit lines in the pipeline and brainstorm Playbooks check paths and names before any shell command.

## [0.10.0] - 2026-10-26

A settings page, a name for every Role, and an effort level per Role. The pipeline now applies your settings when it dispatches.

After updating, run `/reload-plugins`. Settings are optional: nothing changes until you save something.

### Added
- **`/aico:settings`** — opens a local page (a small server on 127.0.0.1, protected by a token in the link) to set each Role's name, model and effort; language and profile; the pipeline (Fix-round limit, parallel or sequential dispatch, optional lanes); and the Gates (ask or auto). Set it as your default (`~/.mcsparrow/config.json`) or as a project override (`.company/settings.json`); the project wins. Ship, installs and the security lanes can only be unlocked from your default. The page stops when you press Done, or after 30 minutes idle. `node scripts/settings.mjs get <key>` prints a resolved value.
- **Role names.** Every Role has a person name (`company/names.json`, for example Ava for the architect), which you can change per level in the settings page.
- **Contracts and decision:** `aico-settings` v1, `role-names` v1 and ADR 0006 (settings resolve in a script and travel in the dispatch).

### Changed
- **The pipeline reads settings.** Setup resolves them once per run; each dispatch passes `model` and `effort` to the Role and carries `Name:` and `Settings:` lines (`dispatch-prompt` v3). Gates, Fix rounds, dispatch mode and optional lanes follow your settings. With nothing set, behaviour is as before.
- **Names are shown.** Scripts, the cooler and brainstorm, Handoffs, Gates and `/aico:help` show a Role's name with the Role. The Lead routes by name only when the name is used as a person.
- Every Role now sets an `effort` level. **High:** architect, code-reviewer, security, pentester. **Low:** writing, art, lookup and support Roles. **Medium:** the rest. `scripts/check.mjs` fails an agent with no `effort` or an invalid one.
- Model changes: writer haiku → sonnet, because user-facing docs need it. vuln-scanner and design-researcher opus → sonnet, because their work is lookup against fixed checklists.

## [0.9.0] - 2026-10-22

Research before you build: three researcher Roles look a topic up online before work starts, and the Product Manager turns the findings into one sourced report. Also a language setting for aico's own output.

After updating, run `/aico:setup` (it installs the `research` skill group) and `/reload-plugins`.

### Added
- **`/aico:research <topic | project | file> [quick|deep]`** — a read-only Playbook. One form approves the research question, the depth (default deep) and the Roles. The researchers search in parallel, and the Product Manager writes one report: `## Verdict` (go, go-with-conditions or no-go, with confidence), `## What to do` (ranked), `## Low-hanging fruit` (impact and effort), `## Risks`, `## Open questions` and `## Sources`. Every claim cites a source with its URL and check date. A claim without a source is marked `unverified` and cannot back the verdict. The report goes to `.company/research/YYYY-MM-DD HH.MM - <Topic>.md`, labelled AI-generated research. Then you pick: start `/aico:feature`, brainstorm, roadmap or park. Only the report is committed, and nothing is pushed.
- **Three Roles:** `market-researcher` (demand, competitors, target users, pricing signals, EU flags for legal), `tech-researcher` (feasibility, libraries and APIs, licenses, fit with the repo, effort and risk; it reports facts and never picks the stack) and `design-researcher` (finds and vets UI/UX skills against your stack, Personas and Art direction; recommends at most 5). Researchers write only their own Handoff and never install anything.
- **Design skills.** `## Design skills` in `.company/project.md` records the approved set: name, source, license, vetted and approved dates. `/aico:feature` runs the design-researcher for a UI product when the set is empty or older than 180 days. Installs run only after you approve the exact commands in a form.
- **`/aico:language [<tag> [project] | clear [project]]`** — the language aico writes in: Handoff prose, forms, reports, summaries and commit summaries. Your default is stored in `config.json` under `~/.mcsparrow/` (or `MCSPARROW_HOME`). A project override is the `aico_language:` line in `.company/project.md`. With neither set, aico writes English, as before. Machine-read parts stay English in every language: frontmatter, headings, status values, blocking tags, file and folder names, commit types.
- **`research` skill group** in `deps/skills.json`: `find-skills` (MIT), included in `core`. aico uses it for guidance only; the search itself uses WebSearch and WebFetch.
- **Checks in `scripts/check.mjs`:** the Role count in the plugin description and docs, every agent listed in `documentation/roles.md` and the spec roster, a `/aico:<name>` entry in `documentation/commands.md` for every Playbook, `Language:` in every dispatch block, and the name and source patterns of skill manifest entries.

### Changed
- **Roles: 29 to 32.** The three researchers join the company. The hierarchy has a "Market & tech research" department, separate from "User research & testing".
- **Dispatches carry `Language:`.** The pipeline resolves the language once per run and passes it to every Role, including the Playbooks that skip pipeline setup (brainstorm, cooler, research, triage, help).
- **`/aico:brainstorm`** accepts a research report. Its close form gains "Research it first".
- **`/aico:lead` and `/aico:triage`** route research, feasibility and quick-win questions to `/aico:research`.
- **Five UI Roles** (ui-ux-designer, frontend-engineer, desktop-engineer, game-engineer, brand-artist) load the approved design skills from their dispatch. A skill that is not installed is named under `## Next`.
- **Development:** `npm test` runs every `scripts/*.test.mjs`. The repo targets Node 24 (`.nvmrc`, `engines`). CI runs with read-only token permissions and pinned action commits. Skill installs need Node 22.20 or later. Text files are stored with LF line endings (`.gitattributes`).

### Fixed
- **Report names are checked before use.** A topic with anything but letters, digits, single spaces or hyphens, or longer than 5 words or 60 characters, is not used. The report is named with the run slug instead, and the commit is made only from the checked name.
- **Presence check stops cleanly on error.** If the install check fails, `/aico:research` shows the error, installs nothing, asks no form and continues on WebSearch and WebFetch.
- **Design-skill dates use your local day.** Dates in `## Design skills` are checked against the local calendar, not UTC, so today is accepted and tomorrow refused in every time zone.
- **Plugin script paths are quoted.** Commands run `node "${CLAUDE_PLUGIN_ROOT}/scripts/…"`, so they work when the install path contains spaces. Skill installs off Windows run `npx` without a shell.

### Rollback
A design-skill install in a product adds `.agents/skills/`, `.claude/skills/<name>` and `skills-lock.json` in that product's repo. To remove a skill, run `npx -y skills@1.7.4 remove <name> -a claude-code` in the product root, then delete its line under `## Design skills`. impeccable uses its own installer, and its uninstall path is not verified.

## [0.8.1] - 2026-10-22

### Fixed
- **The cooler chat reads like a movie script.** A `# THE WATER COOLER` title and logline, `### SCENE n — INT. OFFICE KITCHEN, BY THE WATER COOLER — NIGHT` headings (later `SAME — CONTINUOUS`, `MOMENTS LATER`, …) split by subject with `---`, an italic action line per scene, capitalised speaker cues with the line as a quote and optional `*(parentheticals)*`, walk-ups, walk-offs and passes as action lines, and `**FADE OUT.**` at the end. Every element is its own block, so Markdown no longer runs the chat into one paragraph.
- **Overheard is saved in the file, not shown on screen.** One bullet per idea, problem, worry or question, with who raised it. The terminal gets only the file path, the number of turns and who was there.

## [0.8.0] - 2026-10-22

### Added
- **`/aico:cooler [topic] [turns=N | listen]`** — an unmoderated water-cooler chat. 2–3 random Roles talk about the project (the topic, or something on their mind), one line at a time; random colleagues walk up and others leave (2–5 at the cooler). Ends when everyone passes or at 20 turns (default), after N turns, or when the CEO stops it in `listen` mode, where the CEO can also chime in. Recorded in `.company/cooler/YYYYMMDD-HHMM-<topic>.md` with an "Overheard" list at the top; nothing is built or routed. `/aico:brainstorm` accepts a cooler file as its idea.
- **`/aico:help [command]`** — lists every command, or explains one: usage, each option and its effect, what it does, what you get. Every command also takes `help` / `--help` (e.g. `/aico:feature help`) to show the same.
- **`/aico:version`** — shows the installed plugin version (from `plugin.json`) with its latest changelog entry. Read-only.

### Changed
- **Every command takes `help`.** A lone `help` or `--help` argument on any Playbook shows its `/aico:help` entry and runs nothing.
- **`/aico:brainstorm`** accepts a `.company/cooler/` file; its Overheard list becomes the idea.
- **`/aico:lead`** routes "let colleagues chat informally about the project" to `/aico:cooler`.
- **Docs:** `/aico:cooler`, `/aico:help` and `/aico:version` in the README table, the command guide (the Setup section is now "Setup and help"), getting started, concepts (`.company/cooler/`), the Glossary (Cooler) and the spec (v0.8).

## [0.7.3] - 2026-10-21

### Changed
- **Every ask to the CEO is a form.** Gates, `needs-ceo` questions, picks from audit/pentest/vulnscan/feedback/usability reports, escalations, brainstorm rounds and setup approval all go through AskUserQuestion; the Lead's text reply carries summaries and paths only and never ends with a question (`aico:pipeline`).

## [0.7.2] - 2026-10-21

### Changed
- **Code comments are about the code only.** No Handoff, Step, Role, AI or company notes in product code, tests or config; they stay in `.company/` (`aico:tdd`, `aico:handoff`). The Code Reviewer blocks such a comment as `spec` (`aico:review`).

## [0.7.1] - 2026-10-21

### Added
- **Context budget** — no agent may go over 150k tokens of context. A Role near the budget stops at a clean point and writes a Handoff with the new `status: handover`; the Lead dispatches a fresh Step of the same Role to continue from its `## Next` (no Fix round consumed). The Lead hands itself over via `00-lead-state.md` and a fresh session (`aico:handoff`, `aico:pipeline`).

## [0.7.0] - 2026-10-20

Streamlining the company's own workflow (from the "faster, streamlined development" brainstorm). No new Roles — shared machinery instead.

### Added
- **Handoff Contract** — machine-readable Handoff frontmatter (`base-commit`, `risk-tier`, `acceptance-ids`, `files-touched`) and a `contract|spec|security|test` blocking taxonomy, so the Lead routes and resumes from fields, not prose (`aico:handoff`).
- **`/aico:triage`** — a pre-router Playbook: classify a request by size, risk and type and recommend the shortest valid route before the Brief Gate; risk always overrides size.
- **Plugin CI** (`.github/workflows/ci.yml`) running the checker and tests on every PR, and a **version-consistency check** in `scripts/check.mjs` (plugin.json vs CHANGELOG vs documentation).
- **Deterministic pre-filter** before the Code Reviewer: additive only — it appends findings, never closes a review, never consumes a Fix round.

### Changed
- **Parallel by default** in `aico:pipeline`: independent Roles and Modules are dispatched together; sequence only on real dependencies.
- **Diff-scoped review** from the dispatch's `base-commit`, never `HEAD~1` (`aico:review`, code-reviewer).
- **Risk-tiered testing** (QA): the Brief sets the tier (forced high for auth, payments, personal data, migrations, Contract changes); every acceptance criterion keeps its test; QA may raise a tier, never lower; the full suite still runs at the Ship Gate.
- **Warm rule packs** (`aico:ruleset`): a library pack is reused only if ≤90 days old with no new advisory since; kept-current stacks are JavaScript/Node, SQL (PostgreSQL/MySQL/MariaDB), React, Go, Rust, PHP, CSS, HTML.

## [0.6.0] - 2026-10-20
- On-demand **pentester** (`/aico:pentest`) and **vuln-scanner** (`/aico:vulnscan`) Quality & Security Roles. 29 Roles.

## [0.5.0] - 2026-10-19
- **`/aico:brainstorm`**: Roles weigh in on an idea over rounds until the CEO says done, then build / roadmap / nice-to-have / park.

## [0.4.0] - 2026-10-19
- **Senior Engineer** and the **Ruleset** (sourced Must/Should/May rules per tool, security as law) via **`/aico:standards`**.
