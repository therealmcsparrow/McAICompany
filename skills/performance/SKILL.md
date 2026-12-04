---
name: performance
description: Use when building, reviewing or testing anything with a speed, size or memory goal. Defines the budgets, how to measure per product type, and when exceeding one blocks.
---

# Performance

## 1. Budgets
Use the project's performance budget. When none is set, use these defaults:

| Product type | Metric | Default |
|---|---|---|
| web | LCP | <= 2.5 s |
| web | INP | <= 200 ms |
| web | CLS | <= 0.1 |
| web | Initial JS | <= 200 kB gzipped |
| desktop | Cold start | <= 2 s |
| desktop | Idle memory | <= 200 MB |
| API (any product) | p95 latency | <= 300 ms |
| game | Frame time | <= 16.7 ms at target hardware |

Web metrics are judged at p75. INP comes from field data or a Lighthouse timespan run; in a plain lab run use TBT as the proxy.

A budget counts as CEO-approved only when the project says so. Defaults are not approved until then.

## 2. Measure
Measure the thing that is budgeted:

- **web**: a lab run (Lighthouse or equivalent) on a production build, throttled; bundle size from the build output; real-user data when it exists.
- **desktop**: cold start from process launch to first usable window; memory after 60 s idle, via the OS process monitor or the stack's profiler.
- **API**: a load test at expected traffic against a production-like build; read p95, not the mean.
- **game**: the engine profiler on the target hardware; report the worst sustained frame, not the average.

Never measure a debug build. State build, hardware and conditions with each number.

## 3. Report
Quote numbers from a command you ran this session: `metric - measured - budget - pass/fail`. No "feels fast".

## 4. Over budget
| Budget | Level |
|---|---|
| CEO-approved | Blocking |
| Default, not approved | Nit (recommendation) |

## 5. Builder habits
- Measure before optimizing; fix the biggest cost first.
- New dependency: record its size cost.
- Keep work off the critical path (startup, first paint, frame loop); load lazily.
- Web bundles: estimate and budget size per output chunk, not per feature.
- Web bundles: shared code is copied into every entry or chunk that imports it, and moved code shifts size between chunks.
- Web bundles: settle a new shared module's placement (lazy or shared) before building it.
- Do not trade correctness or accessibility for speed.

Return findings in your final message.
