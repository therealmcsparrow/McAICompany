# ADR 0084: Low-tier features drop the architect and Senior Engineer; triage runs first by default

Date: 2026-12-03. Status: proposed (run P20261203.000001/01-feature). Contracts: `run-state` v3.3, `tier-sets` v2.2, `aico-settings` v4.2.

A feature of size XS or S that triage rates low risk and the CEO approves gets a trusted triage record and runs at tier low, whose Role set drops `architect`, `senior-engineer-map` and `ruleset-sign-off`; the owning builder writes the plan with task `files:` so `sync --plan` still forces the tier high on a risky path. The Lead starts `aico:triage` first for every untriaged feature or fix unless `pipeline.auto_triage` is `off`. Hard to reverse because the low set, the trusted record and the default triage form become the normal way small features run.

Decided: low only for XS and S, because size M spans several Modules (CEO form f01 Q3).
Decided: auto triage on by default with a per-field off switch, because the triage form replaces the short-path form, so the CEO answers one form either way (CEO form f01 Q1).
Decided: the architect leaves the low set, because the builder's plan plus the forced-high plan check covers the risk (CEO form f01 Q2).
