---
name: contracts
description: Use when designing, building or reviewing any McSparrow product structure. Every product is a minimal Core plus pluggable Modules that talk only through versioned Contracts.
---

# Core, Modules, Contracts

Applies to every product type: backend, frontend, desktop and game. Patterns per type are in `references/by-product-type.md`; read only your section.

## Rules
1. **Core is minimal.** It holds only what the CEO approved. Typical Core: bootstrapping, the Module registry/loader, shared Contract definitions, cross-cutting plumbing (config, logging, auth context).
2. **Everything else is a Module**: self-contained, removable, owning its own data, UI and tests.
3. **Modules talk only through Contracts.** A Contract is an explicit interface (functions/types, events, routes/slots, an IPC or plugin API) plus its version. Never import, call or query another Module's internals, tables or private state.
4. **Contracts are versioned and owned by the Architect.**
   - Additive change (new optional field, new event): the Architect may approve it. Bump the minor version.
   - Breaking change: new major version, the old one kept until consumers migrate, and CEO approval.
5. **Contracts come first.** Builders implement against a Contract that already exists. If a Contract you need is missing or must change, stop and ask the architect. Core changes or breaking Contract changes need the CEO.

## Builder checklist
- [ ] My code lives in my Module's folder.
- [ ] Every cross-Module or Core interaction goes through a listed Contract.
- [ ] I added nothing to Core. "It's shared, so it belongs in Core" is not approval. Shared code goes in a Contract or its own Module.
- [ ] My Module can be disabled or removed without breaking compilation or startup of the others.

## Review blockers (never a nit)
- A Module imports or calls another Module's internals, or reads its storage.
- Code added to Core that isn't on the approved Core list.
- A Contract changed without a version bump, or a breaking change without CEO approval.
- Unplanned Core, Contract or security change: a diff touching a Core item, a Contract file or a security-relevant file blocks unless the plan names that change. Security-relevant: code or config that handles auth, permissions, secrets, payments, personal data or crypto; sandbox and permission settings; CI and release workflows; dependency manifests and lockfiles.
- A Module has no contract tests for the Contracts it provides.

## Contract tests
One suite per provided Contract. It exercises only the public interface, so any implementation can be swapped in.

Return findings in your final message.
