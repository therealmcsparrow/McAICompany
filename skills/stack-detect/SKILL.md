---
name: stack-detect
description: Use when a Role needs to know a product's languages and frameworks, or when filling stack in .company/project.md. Maps manifests to installed stack skills.
---

# Stack detect

Roles are language-agnostic. Find the stack and point to the installed skills that know it.

## 1. Detect
If `stack:` is already filled in `.company/project.md`, use it and stop. Otherwise glob the repo root and one level down (skip `node_modules`, `vendor`, `target`, `dist`):

| Manifest | Stack |
|---|---|
| `Cargo.toml` | Rust (Tauri if `tauri.conf.json`; Bevy if `bevy` dep) |
| `go.mod` | Go (Wails if `wails.json`) |
| `package.json` | JS/TS. Check deps for react, next, vue, svelte, electron, tauri; phaser/three = web game |
| `composer.json` | PHP (Laravel/Symfony from deps) |
| `*.csproj`, `*.sln` | .NET (WPF/WinUI/Avalonia/MAUI from refs) |
| `pyproject.toml`, `requirements.txt` | Python |
| `CMakeLists.txt` | C/C++ (Qt if found) |
| `project.godot` | Godot |
| `ProjectSettings/ProjectVersion.txt` | Unity |
| `*.uproject` | Unreal |
| `*.blend` | Blender assets (art, not a runtime stack) |

Write the result as one line: `stack: rust(tauri) + ts(react, tanstack-query)`.

## 2. Use installed skills (if present)
Stack skills load only when your dispatch names them (`aico:skills-vet`). Otherwise use general knowledge plus the project's existing code conventions.

Check the available-skills list. Never assume a skill exists. Missing a stack's skills: say so in your final message so the CEO can run `/aico:skills-vet add`. Never install anything yourself.

## 3. Tool rules
Rules for each tool (Must/Should/May, with sources) live in the project ruleset; see `aico:ruleset`.
