---
name: usability-test
description: aico Playbook. Start only when the CEO asks. Test a design or running product with every Persona (persona, hands-on, accessibility), merge the findings, optionally plan real-user tests, and route fixes.
argument-hint: "<what to test: design path, URL or app> [real-users]"
---

# Playbook: usability-test

## When to use
A design, prototype or running product needs testing against its Personas. Read-only like an audit: nothing is built until the CEO picks fixes. Use the aico:usability knowledge skill for personas, tasks and severity.

## Roles
`aico:product-manager` (Personas if missing), `aico:persona-tester`, `aico:hands-on-tester`, `aico:accessibility-tester`, `aico:ux-researcher` and `aico:legal` (only with `real-users`).
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
You (the main session) are the Lead. Dispatch Roles in the foreground, one task each; each returns its result in its final message.
1. Size it in one line. If `## Personas` in `.company/project.md` is empty, `aico:product-manager` proposes 2-4; ask the CEO to approve them with one AskUserQuestion.
2. Test, in parallel (read-only, disjoint), one task per Persona per tester, with `Persona: <name>` in each task:
   - designs or prototype only: `aico:persona-tester`
   - running app: `aico:hands-on-tester` (give URL or start command and test accounts)
   - always: `aico:accessibility-tester` once, all checks
3. Merge the findings yourself:
   - a verdict per Persona (yes / with difficulty / no)
   - S1 / S2 / S3 findings, de-duplicated, with "n of N Personas hit this"
   - top 5 changes, each with an owner Role
4. `real-users` argument: `aico:ux-researcher` writes a plan, screener, script and consent; `aico:legal` checks the consent. Nothing is sent to real people without the CEO's explicit OK.
5. Present the report. S1 findings (blocking) must be fixed before shipping.

## Output
The usability report. End with one AskUserQuestion (multi-select): which S2/S3 fixes to do, or none. Chosen fixes run as a new `/aico:feature` or `/aico:fix` run that the CEO starts.
