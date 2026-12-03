---
name: client
description: "aico Playbook. Start only when the CEO asks. For Client projects. Intake to brief, estimate and proposal; or, with \"delivery\", package finished work for the client."
argument-hint: "intake <client request> | delivery"
---

# Playbook: client

## When to use
- `intake`: a new client request needs a brief, estimate and proposal.
- `delivery`: finished work must be packaged for the client.
Anything sent to the client waits for the Ship Gate. The main session is the Lead.

## Roles
`aico:account-manager`, `aico:product-manager`, `aico:architect` (estimates), `aico:writer`, `aico:devops` (runbook), `aico:legal`, and one checker, `aico:editor`.

## Steps: intake
1. Size the request in one line. `aico:account-manager`: intake (goals, constraints, budget, deadline, open questions for the client).
2. Brief with superpowers:brainstorming, one question at a time; `aico:product-manager` writes the brief and acceptance criteria. Ask whether specs may live in the client's repo; note the answer in `.company/project.md`, with the client's licence and jurisdiction.
3. Plan: `aico:architect` proposes the parts of the work and an effort estimate each (S/M/L plus a range in days).
4. Build: `aico:account-manager` writes the proposal (scope, phases, estimate, assumptions, exclusions) in the client's voice.
5. Review: one `aico:editor` on the proposal (unclear wording, unsupported numbers). One fix round for real defects; nits listed at the gate.
6. Ship Gate: one AskUserQuestion with summary, nits, options Approve (send) / Change / Stop.

## Steps: delivery
1. Size and restate in 2-3 lines. `aico:writer`: user and admin docs; in parallel `aico:devops`: deployment runbook, environment and credentials checklist (no secrets in files).
2. `aico:legal`: licence and IP transfer check against the proposal. Add feature specs to the package unless they already sit in the client's repo.
3. `aico:account-manager`: delivery letter (delivered vs scope, known issues).
4. Review: one `aico:editor` on the package. One fix round for real defects.
5. Verify once: every item in the package exists and opens (superpowers:verification-before-completion).
6. Ship Gate: one AskUserQuestion, options Approve / Change / Stop.

## Output
Intake: brief, estimate, proposal; the work then runs through `feature`. Delivery: docs, runbook, legal check, delivery letter.
