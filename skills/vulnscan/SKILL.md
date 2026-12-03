---
name: vulnscan
description: aico Playbook. Start only when the CEO asks. On-demand scan of the product's dependencies and code against published vulnerability databases. Reports Critical/High for the CEO to pick and a ready upgrade set for the rest. Changes no code.
argument-hint: (no arguments)
---

# Playbook: vulnscan

## When to use
The CEO wants to know which known vulnerabilities affect the product. Read-only: no builders, no code changes. On demand only.

## Roles
`aico:vuln-scanner`. Use the aico:stack-detect knowledge skill to enumerate dependencies.

## Steps
You (the main session) are the Lead.
1. Tell the CEO first, before any scan: the scan sends dependency names, versions, ecosystems, short fact queries and file hashes to public vulnerability databases, package registries and web search (examples: OSV, NVD, GitHub Advisories, CISA KEV, npm, PyPI, crates.io, deps.dev). A name known or suspected to be private is kept out of queries and listed as unscanned, but audit tools the scanner runs may still send private package names. The model also reads the repo (manifests, lockfiles, code). Say this on a direct dispatch of the scanner too.
2. Dispatch `aico:vuln-scanner` in the foreground. It enumerates dependencies and versions and cross-references NVD/CVE, OSV, GitHub Advisories, the ecosystem database, vendor advisories and CISA KEV. Its final message holds `## Report` (Critical/High, KEV/exploited) and `## Upgrade set` (safe Medium/Low fixed-in bumps).
3. Present the report.
   - A KEV-listed or actively exploited hit is blocking: suggest `/aico:incident`.
   - Other Critical/High: offer `/aico:fix` runs for the ones the CEO picks.
   - The Upgrade set: offer one `/aico:maintain` run that applies those bumps.

## Output
The report, then one AskUserQuestion (multi-select) asking which follow-ups the CEO wants. Never start a run yourself.
