---
name: audit
description: "aico Playbook. Start only when the CEO asks. Assess an existing codebase for quality, tests, security, licences and architecture, and produce one prioritized report. Changes no code."
argument-hint: "[path or scope]"
---

# Playbook: audit

## When to use
The CEO wants to know the state of a codebase. Read-only: no builders, no code changes. The main session is the Lead.

## Roles
`aico:code-reviewer` (quality, Core/Module/Contract fit), `aico:qa` (coverage, gaps, existing suite, performance budget), `aico:security` (vulnerabilities, dependency audit), `aico:legal` (dependency licences vs project licence, GDPR exposure, EU scope check), `aico:senior-engineer` (ruleset compliance, only when `.company/standards.md` exists).
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
1. Size: say the scope in one line (whole repo, a module, a path). Restate the request in 2-3 lines.
2. Dispatch the Roles above in the foreground, one task each, in parallel (they only read). Each returns its findings in its final message: severity, file:line, fix size (S/M/L).
3. Merge the findings into one report in the chat (or a file the CEO names):
   - Critical / Important / Minor, each with file:line, owner Role, fix size
   - Tests and performance: coverage gaps, results against budget
   - Licences and privacy: conflicts, exposure
   - Ruleset violations (as debt, not blocking)
   - Architecture: distance from Core + Modules + Contracts
   - Top 5 next actions
4. Review: one `aico:code-reviewer` check of the merged report for duplicates and unsupported claims; at most one correction round.
5. Verify once: run the existing test suite once and quote the result (superpowers:verification-before-completion).
6. Ship Gate: one AskUserQuestion (multi-select): which items become `aico:fix` or `aico:feature` runs. Options include Stop. Start nothing yourself.

## Output
One prioritized report and the CEO's picks.
