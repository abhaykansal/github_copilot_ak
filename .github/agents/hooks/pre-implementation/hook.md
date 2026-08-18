# Pre-Implementation Hook

## Purpose

Prepare the implementation stage only after planning and design approvals are available.

## Trigger

Run before the Implementation Agent starts.

## Required Checks

- Confirm `docs/requirements.md`, `docs/architecture.md`, `docs/design-review.md`, and `docs/impl-plan.md` exist in the workflow artifacts.
- Confirm the design review and planning handoffs are approved.
- Confirm the current stage is `implementation` and the worktree can be inspected without overwriting user changes.
- Identify unresolved blockers, scope changes, or stale downstream artifacts.

## Failure Behavior

- Block implementation when a required artifact is missing, rejected, or stale.
- Report the exact missing artifact or approval condition and route the workflow back to the responsible stage.

## Rerun Safety

- Read current workflow state on every run.
- Do not mutate Jira, GitHub, deployment environments, or source files.
- Produce the same result when the inputs and state are unchanged.
