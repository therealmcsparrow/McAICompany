---
name: observability
description: Use when building, deploying or reviewing a Module that runs in production or on user machines. Defines logs, metrics, health checks, alerts and consent-based crash reporting.
---

# Observability

You cannot fix what you cannot see. Each Module ships its own signals, exposed without breaking the Module boundary (see `aico:contracts`).

## 1. Per Module (services and web backends)
- [ ] **Structured logs**: one machine-readable record per event, with level, timestamp, Module name and a correlation ID that follows the request across Modules.
- [ ] **No personal data, no secrets** in logs: no e-mail, name, IP, token, password, payment data. Log an opaque ID instead.
- [ ] **RED metrics** per entry point: Rate, Errors, Duration (histogram so p95 is readable).
- [ ] **Health check**: a cheap liveness endpoint and a readiness check that tests real dependencies.
- [ ] **Alert rules**: each alert names an owner, a threshold and a first-response step. An alert without an owner is not shipped.

Alert on user-visible symptoms (error rate, latency against budget) before causes (CPU, disk).

## 2. Desktop and game
- [ ] Local log file with rotation and a size cap; no personal data.
- [ ] **Crash reporting is opt-in**: off until the user agrees, asked in plain language, revocable in settings. Consent and what is sent follow GDPR; legal writes the wording.
- [ ] A crash report holds the stack trace, version and OS only; no file paths with usernames, no content.
- [ ] Anonymous usage telemetry follows the same consent rule.

## 3. Frontend
- [ ] Capture client errors with the release version; scrub user input and tokens in URLs.
- [ ] Analytics and error tracking that set identifiers need consent where GDPR requires it.

## 4. Operations
- Deploys record the version in logs and metrics, so an incident can be tied to a release.
- Dashboards show the RED metrics per Module and the budgets that matter.
- During an incident, logs and metrics are the first evidence.

## Review blockers
- Personal data or a secret in a log line.
- Crash reporting or telemetry that sends before the user opted in.
- A Module in production with no health check.
- An alert without an owner.

Missing metrics: nit (recommendation) unless required up front.

Return findings in your final message.
