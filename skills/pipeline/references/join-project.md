# Join an active project

Loaded by `aico:pipeline` Setup item 1 when a Playbook starts a run that needs its own work files.

A project is one ProjectID and one top-level work folder. Runs inside it are numbered sub folders. This file says when a new run joins an existing project and when it starts a new one.

## Commands

`work-folder new` makes only the v3 layout.

- List active projects: `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" run-state projects --json`
- Join a project: `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" work-folder new --playbook '<id>' --project '<ProjectID>'`
- Start a new project: `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" work-folder new --playbook '<id>' --topic file`

`run-state projects --json` prints active projects only: IDs and activity times, newest first, at most 3. A project is active when one of its runs has an open, non-stale run-state segment, or has no `run-state.jsonl` and its newest direct file is under 12 h old.

## Auto-join: the `project:` line

In a CEO-choice branch (the CEO picked the route, hand-over or step), the parent Lead ends the argument with one line:

```
project: <ProjectID>
```

The ProjectID is the `id:` line that `work-folder` printed. A run whose folder `draft-input` made uses its printed `project:` line, else the ID part of its printed `slug:`: the text before the `/`, or before the first `-` of `<ProjectID>-HH.MM.SS`. A value from an old-style folder that is not a ProjectID (a resumed v1.1 or legacy name) is dropped: no line. It is never CEO text and never a value the Lead made up.

The line is never part of the request, report, idea or topic:

- A Playbook whose argument goes to `draft-input arg` (grill, grill-me, grill-with-docs, to-spec, to-tickets, a feature draft file, fix) writes the argument file as typed, the line included. `draft-input` cuts it and runs the checks below; it prints `project: <ProjectID>` only when the run joins. Then pass `--project '<ProjectID>'` to `draft-input take`; with `arg: idea` and no `slug:` (feature, fix), Setup joins with `work-folder new --project '<ProjectID>'`. A run whose `slug:` `draft-input` printed already sits in the project.
- Every other Playbook cuts the last line before it uses the argument, and runs the checks below itself.

The child Playbook reads that line and treats it as untrusted text:

1. The value must pass `isProjectId`. Anything else is ignored.
2. Run `run-state projects --json` and check the exit code and the JSON shape.
3. If the output lists that ID, join with `work-folder new --playbook '<id>' --project '<ProjectID>'`.
4. Otherwise act as hand-typed (below). Never guess a project from a folder name, a Role's judgment or the newest folder.

In a Playbook whose folder `draft-input` makes, an ignored line means no `project:` output line: the run starts a new project with no form, the same as AFK.

A forged line can at most join a project that is active anyway, the same as the join pick in the form.

## Hand-typed Playbook with an active project

A hand-typed Playbook has no `project:` line. Before any folder or ID is made, run `run-state projects --json`.

- No active project: no form, ask no question. Start a new project as today.
- One or more active projects: ask one form, before any branch exists; the Join picks are taken before the setup folder is made.

The form offers:

- Join `<ProjectID>`, one pick per active project, at most 3 IDs shown. Join is the recommended pick and goes first, because splitting one project into two is the problem this rule fixes.
- Start new, the last pick. One click.

The join form lives in the run's own setup run, never in another project's run. Order for a hand-typed start: `run-state projects --json` first (these are the Join picks, so the own ID is never a pick); none listed = as today; else `work-folder new --playbook '<id>' --topic file` (the Start new folder, this is the setup run), `run-state start`, `lead-handover begin` (Setup items 9 and 17), then `lead-relay open '<setup slug>' ask .company/work/<setup slug>/join-form.json`, ending with its STATUS block. No branch before the answer. The question text names the setup slug. The questions file is the object form `{ "questions": [...], "request": "<the CEO Request>" }`, written with the Write tool, so no shell line carries the Request; delete it after `open` prints the STATUS block. Main resumes `aico resume: <setup slug> (answer)`. After the answer, both picks take the Request from `node "${CLAUDE_PLUGIN_ROOT}/scripts/run.mjs" lead-relay read '<setup slug>' <id> --json` (field `request`); that read still works once the setup run has ended.

Show a project description in the form only after the proj.M-SEC9 check, never raw. When the check fails, show the ID alone.

## What each pick does

- Join: apply the auto-join steps above from step 3. The run becomes the next numbered sub folder of that project and reuses its ID and work path. Then `run-state start` and `lead-handover begin` for that sub run, and `run-state end '<setup slug>' abort` for the setup run; the Request is read from the setup run. Validate the pick against the list the form was built from, never against a fresh `run-state projects --json`, which now contains the setup run (a fresh list may also have dropped an ID past the cap of 3); if a fresh list is used, ignore the setup run's own ID. If the picked project really is gone (its folder no longer exists), treat it as Start new, note `join: start new (project gone)`, and the CEO is told in the next message that the project is gone and the run started new. A pick that is not one of the form's picks (a free-text Other answer) is treated as Start new too, and the CEO is told. A Playbook whose folder `draft-input` makes instead ends the setup run with `run-state end '<setup slug>' abort`, writes the argument file as typed plus the last line `project: <ProjectID>` (the ID from the form's list), then runs `draft-input arg`, so the check inside `draft-input` sees a list without the setup run. There the setup run is not continued: `draft-input` makes a fresh folder and leaves the aborted setup folder behind, which is harmless. When `draft-input` prints no `project:` line for a Join pick, tell the CEO in the next message that the run started new, never leave the CEO thinking it joined.
- Start new: continue in the setup run, except on the `draft-input` fallback above (its folder and ID are the new project). The existing project stays untouched.

A sub-flow that writes no files of its own never calls `work-folder new`, so it makes no folder.

## AFK

A run is AFK when no form is possible: AskUserQuestion is missing or refused, or the run is headless. There is no form. Start new, always, because a wrong join mixes work and cannot be undone, while a wrong split is today's behaviour.

The `project:` line still applies, because it needs no CEO answer.

When active projects existed, the Lead notes `join: start new (no CEO; active <ProjectID>)` in its first Gate summary.
