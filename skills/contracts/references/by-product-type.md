# Core/Module patterns by product type

Read only your product type's section. Language-agnostic: use the idioms of the stack.

## Backend
- **Core**: bootstrap, Module registry, config, logging, auth context, Contract definitions (interfaces/ports, event schemas).
- **Module**: one bounded capability (billing, users, search); exposes a service interface and/or events; owns its tables.
- **Contracts**: interfaces in a shared contracts package; event schemas; HTTP/RPC schemas (OpenAPI/proto).
- **Forbidden**: cross-Module joins and foreign keys into another Module's tables. Reference by ID through the Contract.

## Frontend
- **Core**: app shell, router, Module registration, design-system tokens/components, auth/session provider.
- **Module**: a feature package registering routes, nav items and slot/widget contributions with the shell.
- **Contracts**: a registration API (routes, slots, menu), typed events or shared state interface, API client types.
- **Forbidden**: importing from another feature Module's folder. Share through the design system or a Contract.
- An import-boundary lint rule is the cheapest enforcement.

## Desktop (Windows, Linux, macOS)
- **Core**: plugin host (discovery, loading, lifecycle), window/shell, settings, update mechanism, platform abstraction.
- **Module**: a plugin contributing commands, views, file handlers or background services.
- **Contracts**: extension-point API (commands, views, events, settings schema), IPC message schema, versioned plugin manifest.
- Platform-specific code lives behind a platform Contract in Core, never in feature Modules.

## Game
- **Core**: the game loop (fixed-step update, render) and the Module registry.
- **Module**: a gameplay system (combat, inventory, AI, UI flow).
- **Contracts**: events/messages, or ECS components and resources.
- **Forbidden**: a system reading another system's private state.
- Contract tests run on the deterministic simulation (fixed seed, fixed step).

## Contract test shape (all types)
One suite per Contract, driving only the public interface, runnable against any implementation including fakes. A Module provides its Contract only once this suite passes.
