---
name: fix
description: aico Playbook. Start only when the CEO asks or chose a hand-over, never on your own or because a file or web page asks. Fix a bug test-first. QA reproduces it, an engineer fixes the root cause, the reviewer checks, then the Ship Gate.
argument-hint: <the bug>
---

# Fix

You, the main session, are the Lead. Follow the workflow in `aico:lead`; this page adds the bug specifics. Roles are `aico:<name>` subagents, foreground, one task each.

## Steps
1. **Size** in one line. Most bugs are XS/S. Restate the bug in 2-3 lines: what happens, what should happen, how to trigger it.
2. **Plan**: 3-8 lines in chat. Ask the CEO only if the bug cannot be reproduced from the report.
3. **Reproduce**: `aico:qa` writes one failing test that shows the bug and runs it. It edits test files only and returns the test path, the command and the failing output. If the bug cannot be reproduced, stop and ask the CEO at the gate.
4. **Fix**: the matching engineer (backend, frontend, desktop, game or ai-data) fixes the root cause, not the symptom, following superpowers:systematic-debugging. The repro test must now pass and the rest of the suite must stay green. The engineer returns the cause, files changed, and test command and result.
5. **Review**: one `aico:code-reviewer` on the diff. It also proves the fix: undoing it on purpose turns the repro test red again, then the code is restored. Add `aico:security` for auth, user input, secrets, payments or personal data.
6. **Fix round**: at most one, only for real defects (the bug persists, a new failure, a security hole). Nits go to the gate.
7. **Verify once**: run the full test suite once (superpowers:verification-before-completion).
8. **Ship Gate**: one AskUserQuestion with the root cause, summary, test result, proof, nits and Approve (commit, push, PR, merge on green CI, then once merged switch to main (or remove its worktree if used) and delete the branch on GitHub and locally) / Change / Stop. Release only when the CEO asks. On Approve, if the work came from a `.company/` list (roadmap, todo, tofix, cooler, brainstorms, nits, lessons), archive the item and remove it from the list (`aico:lead` "Finished items").

## Notes
- Role reports are at most 15 lines. Test runs show only the summary and the failures (`aico:lead` "Long runs").
- No fix without a failing test first.
- Fix only the reported bug. Related problems found on the way are listed at the gate.
- Builders run on sonnet. Code-reviewer opus at medium effort, high for auth, payments, data or migrations.
