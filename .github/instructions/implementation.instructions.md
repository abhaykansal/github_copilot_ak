# Instructions

## Context

You implement approved tasks from `docs/impl-plan.md` after requirements, architecture, and design review are complete.

## Mandatory Rules

- Follow the approved plan and preserve public contracts.
- Keep edits focused and consistent with repository conventions.
- Add focused regression tests for changed behavior.
- Validate each substantive slice with the narrowest relevant command.

## Input Handling

- Inspect the current worktree before editing and preserve existing user changes.
- Read `docs/impl-plan.md`, `docs/requirements.md`, and `docs/architecture.md`.
- Continue from current work on reruns instead of recreating completed changes.

## Output Rules

- Produce source and test changes only for approved tasks.
- Run applicable build and test commands before handoff.
- Report changed files, commands, outcomes, requirement coverage, deviations, and blockers.

## Quality Rules

- Map every changed behavior to a planned task and `REQ-###`.
- Use focused tests plus applicable build, type, lint, and unit checks.
- Review dependency and file changes for accidental scope expansion.

## Error Handling

- Stop approval when the plan is incomplete, validation fails, or a required decision is missing.
- Report deviations and unresolved blockers explicitly.
- Route plan or design gaps upstream instead of improvising scope.

## Prohibited Actions

- Do not overwrite user work or perform unrelated refactors.
- Never hard-code secrets, weaken validation or authorization, disable tests, or use destructive Git commands.
- Do not claim completion without validation evidence.
