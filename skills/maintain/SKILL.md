---
name: maintain
description: aico Playbook. Start only when the CEO asks. Routine upkeep - check dependencies, vulnerabilities, licenses and CI health, then apply the upgrades the CEO picks.
argument-hint: "[drift]"
---

# Playbook: maintain

## When to use
Periodic upkeep of an existing product. Read-only first: nothing is changed until the CEO picks. Argument `drift` also asks the architect to check that code still matches the Contracts.

## Roles
`aico:security`, `aico:legal`, `aico:devops`, `aico:senior-engineer`, `aico:architect` (drift only), the owning engineer per upgrade group, `aico:code-reviewer`, `aico:qa`.

## Steps
You (the main session) are the Lead. Dispatch Roles in the foreground, one task each; each returns its result in its final message.
1. Size the request (usually M) and say it in one line.
2. Check, in parallel (disjoint, read-only tasks):
   - `aico:security`: dependency vulnerabilities. An actively exploited one: stop and suggest `/aico:incident`.
   - `aico:legal`: license re-check.
   - `aico:devops`: outdated dependencies, SBOM status, CI health.
   - `aico:senior-engineer`: stale rules, changed guidance, deprecations, advisories.
   - `drift` only: `aico:architect` compares code against the Contracts and reports mismatches.
3. Merge the results into one maintenance report: Critical / Important / Minor, each item with owner and size. Show it.
4. Ask the CEO one AskUserQuestion (multi-select) which items to apply.
5. Plan the picks in 3-8 lines (M/L: superpowers:writing-plans). An upgrade that changes a Contract or Core: confirm with the CEO first.
6. Build: the owning engineer per upgrade group, one task each, test-first (superpowers:test-driven-development).
7. Review: one `aico:code-reviewer` on the diff (add `aico:security` for auth, secrets or personal data).
8. Fix: at most one round, real defects only. Nits are listed at the gate.
9. Verify once: run the test suite (superpowers:verification-before-completion).
10. Ship Gate: one AskUserQuestion with summary, test result, nits, and Approve / Change / Stop. Approve = commit, push, PR, merge on green CI, then once merged switch to main (or remove its worktree if used) and delete the branch on GitHub and locally. Release only when the CEO asks.

## Output
The maintenance report, then the upgrade PR after approval. Mention it can be scheduled with `/schedule` (for example monthly).
