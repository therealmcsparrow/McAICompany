---
name: design
description: "aico Playbook. Start only when the CEO asks. For a design studio. Take a design brief through research, concepts, critique and usability testing to a design delivery package (files, specs, tokens, asset licence record) for the client or the build team."
argument-hint: "<design brief | project | file>"
---

# Playbook: design

## When to use
A design brief that ends in a delivery package, not a release. Ship means the package goes to the client or the build team. The main session is the Lead.

## Roles
`aico:product-manager`, `aico:design-researcher`, `aico:ux-researcher`, `aico:ui-ux-designer`, asset Roles as the brief lists them (`aico:brand-artist`, `aico:motion-artist`, `aico:prompt-artist`, `aico:game-artist`), `aico:frontend-engineer` (only for a requested prototype), `aico:persona-tester`, `aico:hands-on-tester`, `aico:accessibility-tester`, `aico:writer`, `aico:legal`, `aico:code-reviewer` and `aico:security` (prototype code only).
Each dispatch names third-party skills per `aico:lead` "Role skills".

## Steps
1. Size the request in one line. Brief with superpowers:brainstorming, one question at a time; `aico:product-manager` records goal, audience, Personas (propose 2-4 if none), deliverables, platforms, brand constraints, which assets may be AI-generated.
2. Research: `aico:design-researcher` (references, patterns, competitor interfaces) and `aico:ux-researcher` (needs, tasks, journeys), in parallel, only what the brief needs. Findings cite sources.
3. Plan: `aico:ui-ux-designer` produces two or three concepts, each with flows, key screens and a token set (colour, type, spacing, radius, motion). Show them; the CEO picks one in a form.
4. Build, foreground, one task each:
   - Designer details the chosen concept; `aico:writer` supplies UX copy (localisation needs go in the package as a note).
   - Asset Roles list every asset with source, licence, AI flag, and for AI assets tool, prompt, date (`aico:art-direction`).
   - Prototype only if the brief asks: `aico:frontend-engineer`, test-first.
5. Review:
   - Testers per Persona in parallel: `aico:persona-tester`, `aico:hands-on-tester` (running prototype only), `aico:accessibility-tester`.
   - `aico:legal`: per AI public asset the art. 50 duty or why none applies, `deepfake: yes/no`; licence of every asset including fonts and icons.
   - Prototype code: `aico:code-reviewer` and `aico:security`.
6. Fix: one round for real defects (S1 findings, security, licence gaps; the CEO picks S2 ones). Nits go to the gate.
7. Delivery package by `aico:ui-ux-designer`, listing: files (source, exports, prototype), specs (screens, states, components, spacing, behaviour, accessibility notes), tokens (file, names, values), per-asset AI flag with a note that AI output may not be protected by copyright, and the asset licence record. A missing list is a defect.
8. Verify once: every listed path exists (superpowers:verification-before-completion).
9. Ship Gate: one AskUserQuestion, first line "Ship means: ...", legal, accessibility and security results, package path, nits; options Approve / Change / Stop.

## Output
The delivery package. Nothing goes to the client or build team before Approve.
