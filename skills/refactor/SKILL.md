---
name: refactor
description: aico Playbook. Start only when the CEO asks. Restructure existing code toward Core, Modules and Contracts in safe slices, with characterization tests and no behavior change.
argument-hint: <scope>
---

# Playbook: refactor

## When to use
Existing code must move toward a Core plus Modules behind versioned Contracts, with no behavior change. Best started from an audit report; if none exists, offer `/aico:audit "<scope>"` first.

## Roles
`aico:architect`, `aico:senior-engineer`, `aico:qa`, the owning engineer (`aico:backend-engineer`, `aico:frontend-engineer`, ...), `aico:code-reviewer`.
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
You (the main session) are the Lead. Dispatch Roles in the foreground, one task each; each returns its result in its final message.
1. Size the scope (M or L) in one line. Read the audit report as the brief; unclear scope: superpowers:brainstorming.
2. Plan: `aico:architect` returns the target Core list, Module map, Contracts, and slices (each slice moves one Module out). `aico:senior-engineer` maps ruleset rules to the slices; existing violations go to Debt and are never fixed inside a slice. Turn it into a plan (superpowers:writing-plans) and show it to the CEO with one AskUserQuestion: Approve / Change / Stop.
3. Per slice, in order:
   1. `aico:qa` writes characterization tests of current behavior; they must pass before any change.
   2. The owning engineer moves the code behind the Contract. No behavior change. The characterization tests are never edited.
   3. One `aico:code-reviewer` on the slice diff (the same tests must pass unchanged).
   4. Fix: at most one round, real defects only (behavior change, broken Contract, failing test). Nits go to the gate.
4. Verify once: run the full test suite (superpowers:verification-before-completion).
5. Ship Gate per slice: one AskUserQuestion with summary, test result, nits, and Approve / Change / Stop. Approve = commit, push, PR, merge on green CI, then once merged switch to main (or remove its worktree if used) and delete the branch on GitHub and locally.

## Output
One reviewed, tested PR per slice, plus a Debt list. Follow-up fixes are proposed to the CEO as `/aico:fix` runs, never started.
