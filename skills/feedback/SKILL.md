---
name: feedback
description: "aico Playbook. Start only when the CEO asks. Turn user feedback, reviews and support reports into ranked fix and feature proposals the CEO picks from."
argument-hint: "<feedback, reviews or reports to analyse>"
---

# Playbook: feedback

## When to use
The CEO has user feedback, reviews or tickets to turn into decisions. Read-only: nothing is built or shipped. The main session is the Lead.

## Roles
`aico:support` (triage, clusters, draft replies), `aico:product-manager` (ranking, proposals), `aico:ux-researcher` (optional, for survey-style input), checker `aico:editor`.

## Steps
1. Size: say the amount and sources of feedback in one line.
2. `aico:support` triages and de-duplicates the reports into clusters (theme, count, example quotes, severity, affected users) and drafts replies. Returns the report in its final message.
   A cluster that looks security-related: stop and ask the CEO (AskUserQuestion) whether to start `incident`.
3. `aico:product-manager` reads the clusters and the success metric in `.company/project.md`, ranks the top 5, proposes a fix or feature for each with size and expected effect.
4. Review: one `aico:editor` checks that each proposal traces to a cluster and no count or quote is invented. One fix round for real defects; nits listed at the gate.
5. Verify once: counts in the ranking match the clusters (superpowers:verification-before-completion).
6. Ship Gate: one AskUserQuestion (multi-select) with the ranked list; picks become `fix` or `feature` runs; options include Stop. Tell the CEO which Playbooks to start; never start them yourself.

## Output
Clusters, a ranked top 5 with proposals, draft replies, the CEO's picks.
