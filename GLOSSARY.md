# Glossary

**CEO**: the human user. Not a Role. Has the final say and approves work at the Ship Gate.

**Lead**: the main Claude Code session. It sizes the request, plans the work, dispatches Roles, runs the review and asks for the Ship Gate. It is never a separate agent.

**Role**: a job in the company, such as Backend Engineer or Security Engineer. It is an `aico:<name>` subagent with its own context, called in only when the request needs its expertise. It reports in its final message.

**Product Manager**: the Role that decides *what* and *why*: the brief, the scope and the acceptance criteria.

**Playbook**: a named workflow for a recurring kind of work, such as feature, fix, audit or launch. Every Playbook follows the Lead workflow: Size, Brief, Plan, Build, Review, Fix, Verify, Ship Gate.

**Size**: XS/S means one or two files and one concern; M means a few files or modules; L means a new product or many modules. The size decides whether a brief and a written plan are needed.

**Ship Gate**: the one CEO question, asked as a form, before anything is merged or made public. The options are Approve, Change and Stop. A release (tag and version) happens only when the CEO asks for it.

**Fix round**: one pass of a builder fixing real defects that a reviewer found, meaning wrong behaviour, a security hole, a failing test or a missed spec point. At most one round per run; a defect still left after it goes to the CEO at the Ship Gate.

**Nit**: a remark on wording, comments, style or naming. Nits are listed at the Ship Gate and never start a Fix round.

**Own product**: software the company builds and markets itself (SaaS, web app, desktop app or game).

**Client project**: software built to an outside client's brief, ending in a handoff to that client.

**Product type**: *web*, *desktop* or *game*.

**Company type**: `software` (the default), `research`, `marketing` or `design`. It decides which Playbooks fit and what "ship" means.

**Core / Module / Contract**: Core is the minimal part everything depends on. A Module is a pluggable unit outside Core. A Contract is the explicit interface between them, and the only allowed coupling. See `aico:contracts`.

**Persona**: a named target user from the project profile. The user-testing Roles act as a Persona.

**Usability finding**: a problem a Persona hits. It blocks only when an acceptance criterion fails or WCAG 2.2 AA is broken.

**Asset**: a visual or motion deliverable from an artist Role, delivered with its source and licence. It follows the product's Art direction.

**Ruleset**: a product's binding rules (Must/Should/May), with security rules always Must. See `aico:ruleset`.

**Voice preset**: *clear*, *bold* or *technical*. Each project picks one. See `aico:writing`.

**Project notes**: `.company/` in a product repo holds notes such as `project.md`, research reports and brainstorms. It is untracked, and nothing writes run records there.
