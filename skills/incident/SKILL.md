---
name: incident
description: "aico Playbook. Start only when the CEO asks. Handle a production incident fast. Mitigate, check EU reporting duties, draft the reports, then write the postmortem and hand the CEO the command for the follow-up. Urgency allowed; the Ship Gate stays."
argument-hint: "<what is broken, impact, since when>"
---

# Playbook: incident

## When to use
Something is broken or exposed in production. No brief and no long plan: urgency is allowed, the Ship Gate is kept. The run ends after mitigation, reports and postmortem; the fix is a separate `fix` run. The main session is the Lead.

## Roles
`aico:devops` (triage, mitigation, postmortem), `aico:security` (if security-related), `aico:legal` (reporting duties and drafts), checker `aico:editor` for the report drafts.

## Steps
1. Size: severity and impact in one line. Plan in 3-8 lines in the chat.
2. In parallel, foreground, one task each: `aico:devops` triages (impact, scope, timeline) and proposes a mitigation (rollback or feature flag); `aico:security` if security-related; `aico:legal` runs the reporting check per `aico:eu-compliance` and drafts every report due before the fix ships: CRA early warning (24 h), CRA notification (72 h), GDPR breach notice to the authority (72 h). CRA reports go to CSIRT/ENISA through the single reporting platform.
3. Ship Gate (mitigation): one AskUserQuestion, Approve / Change / Stop. On Approve `aico:devops` applies it.
4. Review: one `aico:editor` on the report drafts (facts match the triage, no speculation stated as fact). At most one fix round for real defects.
5. Ship Gate (reports), once per deadline: one AskUserQuestion showing the draft path, the deadline as a clock time, and that the CEO submits. Approve / Change / Stop.
6. `aico:devops` writes the postmortem: timeline, root cause as known, what must change.
7. Verify once: confirm the mitigation took effect (superpowers:verification-before-completion).

## Output
Mitigation applied, report drafts, postmortem. Tell the CEO to start the fix: `/aico:fix "<root cause>"`. List every open final-report deadline as a date (CRA final report: 14 days after a fix is available, 1 month after the notification). Never drop a deadline.
