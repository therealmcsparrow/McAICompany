---
name: content
description: "aico Playbook. Start only when the CEO asks. For a marketing or content agency. Produce one piece of content (article, post, newsletter, script, page copy) with sources, images and disclosures, check claims, licences and accessibility, and end at the Ship Gate before it is published or handed to the client."
argument-hint: "<topic, brief or existing draft to improve>"
---

# Playbook: content

## When to use
One piece of content. A multi-channel effort: use `campaign`. Nothing is built. The main session is the Lead.

## Roles
`aico:product-manager`, `aico:writer` (or `aico:marketer` for SEO or conversion copy), `aico:market-researcher`, `aico:brand-artist`, `aico:prompt-artist`, `aico:motion-artist` (only if images or video are needed), `aico:localizer`, `aico:legal`, `aico:accessibility-tester`, and one checker, `aico:editor`.
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
1. Size the request in one line. Unclear request: brief with superpowers:brainstorming, one question at a time (audience, purpose, format, length, channel, voice, one call to action). A draft as argument: the brief says what to improve.
2. Plan: `aico:writer` outlines sections, key points, claims needing a source, call to action. Show it in the chat; get the CEO's OK.
3. Build, foreground, one task each:
   - `aico:market-researcher` when the piece states facts or numbers: facts as `[S#]`. Skip otherwise and say so at the gate.
   - The outline's Role drafts in the project's voice. Every claim carries `[S#]` or `(unverified)`.
   - Visual Roles as needed; each lists assets with source, tool, licence, AI flag.
   - `aico:localizer` for extra languages.
4. Review, once, on text and asset list:
   - `aico:editor`: claims cited or marked unverified.
   - `aico:legal`: per AI asset the art. 50 duty or why none applies, `deepfake: yes/no`; licence of every asset; no invented testimonials; ad and sponsored labels; price and green claims (Directive (EU) 2024/825); comparative advertising (2006/114/EC); data-use wording.
   - `aico:accessibility-tester`: headings, alt text, captions, transcripts, contrast, reading level.
5. Fix: one round, real defects only. Nits go to the gate.
6. Verify once: re-check the changed parts (superpowers:verification-before-completion).
7. Ship Gate: one AskUserQuestion, first line "Ship means: ...", summary, open checks, nits; options Approve / Change / Stop. Any open check blocks Approve.

## Output
The final piece, sources, asset list with licences. The CEO publishes or sends it; client delivery goes through `client`.
