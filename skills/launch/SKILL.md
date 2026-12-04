---
name: launch
description: "aico Playbook. Start only when the CEO asks. Take a product or release public with positioning, landing/store copy, release notes, privacy and terms. Ends at the Ship Gate."
argument-hint: "<product or release to launch>"
---

# Playbook: launch

## When to use
A product or release goes public. Publishing and deploying always wait for the Ship Gate. The main session is the Lead.

## Roles
`aico:product-manager`, `aico:marketer`, `aico:writer`, `aico:legal`, `aico:brand-artist`, `aico:prompt-artist`, `aico:motion-artist`, `aico:localizer`, `aico:frontend-engineer` (only if a landing page is built), `aico:code-reviewer`, `aico:devops` (publish), and one checker, `aico:editor`.
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
1. Size the request in one line. Unclear request: brief with superpowers:brainstorming, one question at a time (audience, key message, channels, success metric); `aico:product-manager` writes it.
2. Plan: 3-8 lines in the chat. If a landing page needs Core or Contract changes, use superpowers:writing-plans.
3. Build, foreground, one task each; parallel only for disjoint files:
   - `aico:marketer`: positioning, landing and store copy, SEO, announcement posts.
   - `aico:writer`: release notes, getting-started docs.
   - `aico:legal`: EU scope check (`aico:eu-compliance`), privacy policy, terms, cookie/consent, claims check.
   - Visuals: `aico:brand-artist` (OG, social, store images, icons), `aico:prompt-artist`, `aico:motion-artist`.
   - Then `aico:marketer` merges legal's changes and the asset list into the copy (claims, consent wording, alt texts); `aico:localizer` for extra languages.
   - `aico:frontend-engineer`, test-first, if the landing page must be built or changed.
4. Review: `aico:editor` on the copy (claims cited or marked unverified); `aico:code-reviewer` only if code was written. One fix round for real defects; nits to the gate.
5. Verify once: run the test suite if code changed, and check every link and asset (superpowers:verification-before-completion).
6. Ship Gate: one AskUserQuestion with summary, checks, nits; options Approve / Change / Stop. Nothing is published before it.
7. On Approve, `aico:devops` publishes or deploys.

## Output
Copy, release notes, legal documents, assets, and the published launch.
