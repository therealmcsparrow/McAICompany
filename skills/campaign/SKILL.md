---
name: campaign
description: "aico Playbook. Start only when the CEO asks. For a marketing or content agency. Plan and produce a multi-channel campaign (positioning, copy, images, video storyboards, translations), check claims, AI disclosure, asset licences and accessibility, and end at the Ship Gate before anything is published or handed to the client."
argument-hint: "<campaign goal, client brief or audience>"
---

# Playbook: campaign

## When to use
A multi-channel effort with several deliverables. One piece of content: use `content`. Nothing is built or deployed; the work is text, images, prompts and storyboards. The main session is the Lead.

## Roles
`aico:product-manager`, `aico:account-manager` (client words into brief), `aico:market-researcher`, `aico:marketer`, `aico:writer`, `aico:brand-artist`, `aico:prompt-artist`, `aico:motion-artist`, `aico:localizer`, `aico:legal`, `aico:accessibility-tester`, `aico:persona-tester`, and one checker, `aico:editor`.
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
1. Size the request in one line. Brief with superpowers:brainstorming, one question at a time: goal, audience, key message, channels, deliverables, success metric, budget, deadline. With a client, `aico:account-manager` drafts the brief first.
2. Plan: `aico:market-researcher` gathers audience, competitors and facts; every fact cited `[S#]`. Then `aico:marketer` writes positioning, messaging, channel plan and deliverables list. Show the plan in the chat and get the CEO's OK before production.
3. Build, foreground, one task each; parallel only for disjoint files:
   - `aico:marketer`: SEO, post and ad copy; `aico:writer`: long-form and landing copy in the project's voice.
   - `aico:brand-artist`, `aico:prompt-artist`, `aico:motion-artist`: visuals, prompts, storyboards. Each lists every asset with source, tool and licence, and marks AI-generated images, video or text.
   - `aico:localizer` when more than one language is needed.
   Every claim carries `[S#]` or is marked `(unverified)`.
4. Review, once, on the final copy and asset list:
   - `aico:editor`: every claim cited or marked unverified.
   - `aico:legal`: EU scope check; no invented testimonials; ad and sponsored labels; price and green claims (Directive (EU) 2024/825); comparative advertising (2006/114/EC); consent wording; per AI asset the art. 50 duty or why none applies, `deepfake: yes/no`; licence of every asset.
   - `aico:accessibility-tester`: alt text, captions, transcripts, contrast, reading level.
   - `aico:persona-tester` as each target persona: is the message understood, does the call to action work.
5. Fix: one round, real defects only (unsupported claim, missing licence or disclosure, accessibility failure). Add the source or mark `(unverified)`; never reword a claim to dodge the editor. Nits go to the gate.
6. Verify once: re-run the checks on what changed and confirm no claim, disclosure or licence is missing (superpowers:verification-before-completion).
7. Ship Gate: one AskUserQuestion, first line "Ship means: ...", summary, open checks (claims, AI disclosure, licences, legal, accessibility), nits; options Approve / Change / Stop. Any open check blocks Approve.

## Output
Final files, asset list with licences, and what to publish or send. The Lead publishes nothing; client delivery goes through `client`.
