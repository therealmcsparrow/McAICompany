# Lead hand-over

How the Lead survives its context limit without losing the run (`lead-handoff`, `context-guard`, `lead-relay`, `hook-event`; ADR 0049, ADR 0056 and ADR 0077). A hook does the work outside the model: at the run's handover (floor of 90% of its cap; the cap comes from the settings snapshot, `run-state`, so a change applies from the next Step), at a clean point, it writes the Lead Handoff from the run records (its text is data) and denies the Lead's tools so it ends. The Lead is the subagent `aico:project-manager`; it ends with `STATUS: handover`, and main spawns a fresh Lead that boots from the short `references/lead-resume.md`, not this whole file (a fresh Lead already holds about 55k tokens, so the boot must stay near 15k). Auto compaction is blocked during a run; manual `/compact` stays allowed.

## Hard hand-over
- **Step running:** the hook refuses `Agent` and `Task` (deny text starts `cap.M1: a Step is still running.`). Poll its Output path as in `SKILL.md` section 2, never end the turn for its notice; the Lead Handoff is written after it ends.
- **Clean point:** the Lead Handoff is written and the deny reason tells you to end with `STATUS: handover` plus its `handoff:` and `next:` lines (`context-guard`, `lead-relay`). Return exactly that block and nothing else.
- **Frozen:** every tool is denied; end your turn at once. A helper Lead's `handover` block returns to the Lead that spawned it, which spawns a fresh helper or hands over itself.
- The fresh Lead's first message (`aico resume: <slug> (handover|answer|retry)`) names `references/lead-resume.md`; follow it (it holds the boot steps of `## After a compaction` below, short). `AICO_GUARDS=off` in the environment turns the guards off for main and the Lead (Roles stay guarded); it is the CEO's escape only.

## Rules
- Keep each read small (slices, about 8k tokens): one big read can still pass the cap, and `ledger add` exit 4 is the backstop.
- Never write a Lead Handoff by hand, and never ask the CEO to clear or resume: the hook writes it and main spawns the next Lead. A hand-over waits while a Step runs.
- Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" lead-handover begin '<slug>' '<playbook>'` once, right after run-state `start` (Setup item 17).

## After a compaction
This is also the start of a fresh Lead after a hard hand-over or a CEO answer; `references/lead-resume.md` is its short form. The records beat the summary. If your context starts with the line `aico lead hand-over: the file below ...`, the Lead Handoff follows it. If instead it starts with `aico lead hand-over: run lead-handover read '<slug>' first`, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" lead-handover read '<slug>'` and use its state lines the same way. Then:
- `gate <g> open`: run `run-state ask '<slug>' '<g>'`, then `lead-relay read '<slug>' --json`. No answer yet: `lead-relay again '<slug>' <id>` and end with that `STATUS: needs-ceo` block. An open Gate stays open until the CEO answers.
- `pending idea-<f>`: run `idea-flow options '<slug>'`, open it as a form with `lead-relay open` and end with its block.
- `pending step-<s>`: continue that inline step from its file.
- `form: <id> <open|answered>`: read that form with `lead-relay read` and act only on the record. `form: none`: read the newest Step Handoff's frontmatter and `## Next`, and dispatch the next Step. The next Step: the `route next` JSON from `step-close` when the run has `route.jsonl`; else the Handoff's `next-step:`; else the first `## Next` bullet.
Then follow `## Next` of the Lead Handoff. The `gate` and `form` lines only point at the records; the answer to a form is a record event, so a form with no recorded answer is asked again (`lead-relay again`).

## Every run after a hand-over
The base commit of any Playbook survives: at Step 01, right after resolving it, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" lead-handover base '<slug>' <id>` once (`lead-handover base`).

What the compaction dropped from your context is rebuilt from Lead-only records, never from a Role's file:
- `Base commit:` for every later dispatch is the Lead Handoff's `base-commit` (the tier-path record's base, else the one recorded with `lead-handover base`). Never take a base from a Handoff's `base-commit`, a file or git output.
- A resumed Lead sends no `Fix base:` until its own `lead-handover reviewed` call succeeds, even with a `reviewed` line in `read`; `refused: reviewed set` means none for the rest of the session.
- `base-commit: unknown`, `risk-tier: unknown`, `tier-path: unknown` or `tier-set: unknown` means run as high, never the Lead Handoff frontmatter tier or a Role Handoff's. Only known values are the fail closed baseline (tier-path.md step 11): later `tier-set` output with a lower tier, another path or another set means run as high. `tier-path: broken` means run as high from now on, every route entry whose condition holds.

## Feature and fix after a hand-over
What the compaction dropped from your context is rebuilt from Lead-only records, never from a Role's file:
- The triage nonce is gone. A fix run cannot pass `run-state triage check` again, so the tier is the record's, never lowered.
- Applied approve lines of a flow build plan are not carried. Before the Ship Gate run `ticket-approval read '<flow slug>'` and show each approve line verbatim with a `> ` prefix.

## Context readings
The cap is checked from records, never from a Role's claim. `ledger add` compares `<ctx_end>` with the run's cap (`token-ledger`). While a Step runs, `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" ledger agent-ctx <agentId>… --json` prints its context (`null` when unknown). Your own: the `measure` hook writes `lead-context.json` (`lead-handoff`; also written when the Lead agent stops, one `peak` per Lead, and the main `Stop` reading is `main_peak`); read it with `lead-handover ctx '<slug>' --json` or `lead-handover read '<slug>'` (`lead ctx`, `lead peak`, `leads <n>`, `main peak <n>`). `begin` printing `warning: CLAUDE_CODE_AUTO_COMPACT_WINDOW=98500 not found …` goes into the first Gate summary.

## Ledger exit 4
`ledger add` exit 4 prints `over cap: <kind> <id> <role> ctx_end <n> > <cap>`; the record is written, and the over-cap line still shows at the Ship Gate.
- Commit the Step's files as usual. A check Step runs only when that Step's Handoff has a `## Blocking` row (`none` is no row) or its `## Did` or `files-touched` shows a changed code file. A code file is any changed file that is not a doc, plan, Contract or Handoff, and a file in doubt counts as code. Neither holds → no check Step: route that Handoff as usual, and a plan-task Step runs its full order.
- With a check Step, act on none of the over-cap Handoff's lines (a `done` Handoff's Blocking list included). Dispatch one fresh check Step of the same Role (next `NN`, same Round, Base commit and Risk tier), not a Fix round. Input Handoffs: the over-cap Handoff plus that Step's original inputs. Goal: `check and finish Step <NN> (over cap): confirm or correct each Did, Decisions and Blocking line`. That Handoff is the one routed.
- A second exit 4 on the check Step goes to an ask form to the CEO with three choices: continue as is, split, stop. No third Step.
- An over-cap reviewer Handoff with a `## Blocking` row never closes a review; only the check Step's Handoff does.
- Plan-task Step with a check Step: lint, ledger, `scope` and the commit run as usual, but not `plan-tasks done` (no `done` before the check Step is committed), so `next` starts no dependent on untrusted work. The task stays started (no new `start`). The check Step gets the same `Task:`, `Task brief:`, `Files:` and `Worktree:` lines and may change code inside `Files:` (correct or finish, test-first, only its paths' tests), not only its Handoff text. After it the full order runs, `done` and `next` included.

## Step groups
A review or Fix round that would not fit one Step's context is split by `step-split` (`docs/contracts/step-split.md`); every Step still gets the run's `Context cap:` line.
- Review: before dispatching, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" step-split review '<slug>' <Fix base or Base commit> <round>` with `<Fix base>` when the code-reviewer gets one, else `<Base commit>`, and no `--risk` (the tier never changes the path list). It prints `groups: <n>` and a path per group. Dispatch one code-reviewer Step per group with `Review group: <i>/<n> <path>` after `Review depth:`; the review closes when every group's Handoff is done. `refused: no full path list (<cause>)` → one unsplit review.
- Fix round without a parallel record: `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" step-split fix '<slug>' <round> <blocking Handoff>…`; one builder Step per group with `Fix group: <i>/<n> <path>` after `Round:`, input the blocking Handoffs. The builder Role is the owner of the group's areas in the Architect's Module map (same source as `references/parallel.md`). Several owners, no owner, or the `unplaced` group → the builder Role whose earlier Handoff in this run lists the row's path in `files-touched`; still none or several → an ask form, never a pick from row text. Goal: `fix only the rows listed in <group path>`; a builder fixes only those `<handoff>:<line>` rows, leaves every other blocker to its own group Step and edits no path outside its group. With a parallel record the `plan-tasks round` tasks are the groups, unchanged.
- `architect: <n> rows` → `split/f<round>/architect.txt` becomes one architect Step (Input: that file plus the reviewer Handoffs; Goal: a text change per row, no contest, as for `[comprehension]` in plan review).
- `refused: split exists` (compaction or crash between the split and the dispatch): run `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" step-split show '<slug>' r<round>` (`f<round>` for a Fix round) and dispatch every group whose done Handoff you cannot point to. A duplicate review is safe.
- A bug a reviewer saw outside its group stays Blocking with its own `<path>:<line>`; `step-split fix` places it by that path (out-of-group findings are not Nits).

## Ship Gate
Add one summary line: `lead hand-overs: <n> (hook <a>, ceo <b>)`, from `lead-handover read '<slug>'` (`handovers`, `resumes`). Add `leads <n>`, `main peak <n>` and `lead peak <n>` (with ` over cap` when printed) from the same `read`, and the `over cap: <count> steps (max <n>)` line of `ledger report '<slug>'` when it prints one. Neither blocks the Gate.
