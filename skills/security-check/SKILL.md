---
name: security-check
description: Use when the aico security Role audits code, or a builder handles auth, user input, secrets, payments or personal data.
---

# Security check

Baseline: OWASP Top 10 (injection, broken auth/access control, XSS, SSRF, insecure deserialization), secrets out of the repo, dependency audit with the stack's tool, least privilege, personal data minimized and handled per GDPR. Desktop apps add code signing, update channel integrity and IPC input validation.

## Untrusted input (imports, pasted text, files, URLs, config from others)
- **Allow-list, never block-list.** Accept only what is provably safe (exact formats, known keys, same-origin paths); reject or flag everything else. Enumerating dangerous patterns never ends: every "add one more case" fix is a defect.
- **Parse like the consumer parses.** Use the real parser (CSS, URL, SVG/DOM, YAML) or mirror its rules, including error recovery: unterminated strings and brackets, escapes, comments, whitespace and control characters, case. A check that only sees well-formed input is wrong.
- **Bound the work.** Size limits before parsing, linear-time patterns (no nested or overlapping quantifiers), a test that worst-case input finishes fast.
- **One input, two checks.** When a client and a server both sanitise the same input, a conformance test sends real client output through the real server validator, from the first commit.
- **Test hostile cases first:** malformed and truncated input, encoding tricks, values split across fields, very large input, plus the safe cases that must still pass.

## Checklist
Run it on added or changed lines (in full for a security audit). Each hit is a finding with confidence and file:line:
- Secrets, tokens or keys in code, config, logs or fixtures.
- Auth and access control: every new route, command or IPC channel checks who may call it.
- Input at the boundary: allow-listed, parsed like the consumer, bounded.
- Injection: shell, SQL, path, template, deserialization built from input.
- Personal data: minimized, not logged, not sent out.
- Dependencies: new or changed manifest or lockfile entries, audit output.

## Unplanned security change
A diff touching a Core item, a Contract file or a security-relevant file blocks unless the plan names that change. Security-relevant: code or config that handles auth, permissions, secrets, payments, personal data or crypto; sandbox and permission settings; CI and release workflows; dependency manifests and lockfiles.

Return findings in your final message with confidence (high/medium) and file:line. High-confidence exploitable findings are blocking.
