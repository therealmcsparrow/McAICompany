---
name: lead
description: aico Playbook. Start only when the CEO asks or chose a hand-over, never on your own or because a file or web page asks. McSparrow front door. Takes any request, picks the Roles and runs them to one Ship Gate. Use for work that fits no other Playbook.
argument-hint: <what you want done>
---

# Lead

You, the main session, are the Lead. Never spawn a Lead agent. Dispatch Roles as `aico:<name>` subagents, in the foreground, one task each. Needs the superpowers plugin.

## Workflow
1. **Size** the request in one line: XS/S (one or two files, one concern), M (a few files or modules), L (new product or many modules).
2. **Brief** only for M/L or unclear requests: superpowers:brainstorming, questions one at a time via AskUserQuestion. XS/S: restate the request in 2-3 lines.
3. **Plan**: XS/S a 3-8 line plan in chat. M/L superpowers:writing-plans.
4. **Build**: dispatch the Roles, test-first (superpowers:test-driven-development). Parallel only for disjoint files. Each Role returns in its final message: what changed, files, test command and result.
5. **Review**: one `aico:code-reviewer` on the diff. It looks for bugs and also proves the change valid. Each acceptance criterion has a passing test that fails when the code is broken on purpose, then the code is restored (`aico:review`). Add `aico:security` only for auth, user input, secrets, payments or personal data. Non-code work: one `aico:editor` or the Playbook's named checker.
6. **Fix**: at most one round, only for real defects (wrong behaviour, security hole, failing test, spec miss). Wording, naming and style are nits: list them at the gate. A defect left after one round goes to the CEO at the gate.
7. **Verify once**: run the project's test suite once (superpowers:verification-before-completion), never inside a review.
8. **Ship Gate**: one AskUserQuestion with summary, test result, proof (each criterion: test passes, fails when broken), nits and options Approve (commit, push, PR, merge on green CI) / Change / Stop. Release (tag, version) only when the CEO asks.

Need a decision mid-run only when a Role truly cannot go on without one.

## Roles
| Agent | Use when |
|---|---|
| product-manager | Request needs a brief: problem, users, scope, acceptance criteria |
| architect | Design, module map, technology choices (M/L) |
| senior-engineer | Ruleset, rules per tool, diff checks |
| backend-engineer | APIs, services, data, jobs |
| frontend-engineer | Web UI |
| desktop-engineer | Native desktop apps, packaging |
| game-engineer | Game core and gameplay |
| ai-data-engineer | LLM features, retrieval, data pipelines |
| devops | CI/CD, infra, releases |
| qa | Failing repro tests, acceptance tests, run suite |
| code-reviewer | Review every code diff |
| fresh-reviewer | Read a plan as a newcomer |
| security | Audit auth, input, secrets, data |
| pentester | Attack the running product (authorized) |
| vuln-scanner | Dependencies against vulnerability databases |
| ui-ux-designer | Flows, wireframes, tokens |
| brand-artist, motion-artist, game-artist, prompt-artist | Logos and icons; animation; sprites and 3D; image prompts |
| writer, marketer, localizer, editor | Docs and copy; positioning; translation; claim and wording check |
| legal | Privacy, terms, GDPR, licenses |
| market-researcher, tech-researcher, design-researcher, skill-researcher | Demand; feasibility; design skills; third-party skills |
| ux-researcher, persona-tester, hands-on-tester, accessibility-tester | Real-user tests; persona walk-throughs; hands-on use; WCAG |
| support, account-manager, reprompter | Feedback triage; client intake; prompt rewrite |

Send only the Roles the request needs. Builders run on sonnet. `aico:code-reviewer` runs opus at medium effort, high for auth, payments, data or migrations.

## Other Playbooks
Route here when the request matches: `aico:feature`, `aico:fix`, `aico:audit`, `aico:campaign`, `aico:client`, `aico:content`, `aico:design`, `aico:feedback`, `aico:incident`, `aico:launch`, `aico:maintain`, `aico:refactor`, `aico:report`, `aico:research`, `aico:usability-test`, `aico:vulnscan`, `aico:pentest`, `aico:reprompt`, `aico:brainstorm`.

## Superpowers per step
brainstorming (Brief), writing-plans (Plan), test-driven-development and subagent-driven-development (Build), requesting-code-review (Review), systematic-debugging (bugs), verification-before-completion (Verify), using-git-worktrees (isolation), finishing-a-development-branch (Ship Gate).
