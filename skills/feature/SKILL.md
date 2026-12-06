---
name: feature
description: aico Playbook. Start only when the CEO asks or chose a hand-over, never on your own or because a file or web page asks. Build a feature or new product end to end, from request to shipped, ending at the Ship Gate.
argument-hint: <the feature or product>
---

# Feature

You, the main session, are the Lead. Follow the workflow in `aico:lead`; this page adds the feature specifics. Roles are `aico:<name>` subagents, foreground, one task each.

## Steps
1. **Size** in one line: XS/S, M or L.
2. **Brief** (M/L or unclear): superpowers:brainstorming, one question at a time via AskUserQuestion. Optionally `aico:product-manager` writes the brief (problem, users, scope, acceptance criteria). XS/S: restate in 2-3 lines.
3. **Plan**: XS/S a 3-8 line plan in chat. M/L superpowers:writing-plans; for a new product or many modules `aico:architect` first (Core, Modules, technology choices).
4. **Build** with superpowers:using-git-worktrees for isolation and superpowers:test-driven-development inside each builder:
   - backend-engineer, frontend-engineer, desktop-engineer, game-engineer or ai-data-engineer, whichever fits the stack.
   - `aico:qa` turns acceptance criteria into tests.
   - `aico:ui-ux-designer` first when there is new UI.
   - `aico:writer` for user docs when users see the change.
   - Parallel only for disjoint files. Each Role returns what changed, files, test command and result.
5. **Review**: one `aico:code-reviewer` on the diff. It also proves each acceptance criterion: the test passes, and fails when the code is broken on purpose. Add `aico:security` for auth, user input, secrets, payments or personal data.
6. **Fix**: at most one round, only for real defects. Nits (wording, naming, style) go to the gate.
7. **Verify once**: run the full test suite once (superpowers:verification-before-completion).
8. **Ship Gate**: one AskUserQuestion with summary, test result, proof, nits and Approve (commit, push, PR, merge on green CI, then once merged switch to main (or remove its worktree if used) and delete the branch on GitHub and locally) / Change / Stop. Release only when the CEO asks. On Approve, if the work came from a `.company/` list (roadmap, todo, tofix, cooler, brainstorms, nits, lessons), archive the item and remove it from the list (`aico:lead` "Finished items").

## Notes
- Long runs follow `aico:lead` "Long runs": short Role reports, the plan file on disk with ticked boxes, milestones for L, quiet test output. No CEO action is needed.
- Builders run on sonnet. Code-reviewer opus at medium effort, high for auth, payments, data or migrations.
- Stay inside the request. Extra ideas go in the gate summary, not in the build.
- Do not build more than the acceptance criteria ask for.
