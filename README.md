# aico

aico is a Claude Code plugin that runs a small company for you. You are the CEO: you ask for work and approve the result once, at the end. Your main Claude session acts as the Lead and sends specialist Role agents to do the work. Roles cover code and non-code work (design, content, research, legal, client work).

**1.0.0 is a breaking slim rewrite.** Plain Markdown on top of superpowers. The old version is at git tag `pre-slim`.

## Install
Needs the [superpowers](https://github.com/obra/superpowers) plugin. Install it first, then aico, with `/plugin` in Claude Code.

## Use
Ask for work in plain words, or call a Playbook directly:
- `/aico:lead <request>` front door for anything
- `/aico:feature <feature>` build a feature or product
- `/aico:fix <bug>` fix a bug test-first
- others: see Playbooks below

## The workflow
1. Size the request: XS/S, M or L.
2. Brief (M/L or unclear only), through questions one at a time.
3. Plan: a few lines for small work, a written plan for M/L.
4. Build: Roles work one task each, test-first.
5. Review: one code-reviewer (plus security when risky). It finds bugs and proves the change valid: each criterion's test passes, and fails when the code is broken on purpose.
6. Fix: at most one round, real defects only.
7. Verify: run the test suite once.
8. Ship Gate: you Approve / Change / Stop. Releases only when you ask.

Long runs survive auto-compaction: the plan lives on disk with ticked boxes, Role reports are short, and L work is built in milestones. You still answer one Ship Gate.

## Roles
Product and design
- product-manager, ui-ux-designer, ux-researcher
Engineering
- architect, senior-engineer, backend-engineer, frontend-engineer, desktop-engineer, game-engineer, ai-data-engineer, devops
Quality and security
- qa, code-reviewer, fresh-reviewer, security, pentester, vuln-scanner
Testing with users
- persona-tester, hands-on-tester, accessibility-tester
Art
- brand-artist, motion-artist, game-artist, prompt-artist
Words and market
- writer, marketer, localizer, editor, legal
Research and support
- market-researcher, tech-researcher, design-researcher, skill-researcher, support, account-manager, reprompter

One line per Role is in [documentation/roles](documentation/roles/README.md).

## Playbooks
lead, feature, fix, audit, campaign, client, content, design, feedback, incident, launch, maintain, refactor, report, research, usability-test, vulnscan, pentest, reprompt, brainstorm, cooler, skills-vet.

## Protect .env
Add this to `~/.claude/settings.json` so Claude cannot read or change `.env` files:
```json
{"permissions":{"deny":["Read(**/.env)","Read(**/.env.*)","Edit(**/.env)","Edit(**/.env.*)","Write(**/.env)","Write(**/.env.*)"]}}
```

## Docs
[documentation/README.md](documentation/README.md)

