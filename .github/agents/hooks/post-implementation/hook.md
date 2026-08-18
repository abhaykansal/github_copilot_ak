# Post-Implementation Hook

## Purpose

Confirm that implementation produced reviewable evidence before code review begins.

## Trigger

Run after the Implementation Agent completes and returns an approved result.

## Required Checks

- Confirm the implementation handoff identifies changed files and requirement coverage.
- Confirm focused tests and applicable build or type checks were reported with outcomes.
- Confirm the implementation stayed within the approved plan or clearly records deviations.
- Confirm the source diff and tests are available for independent review.

## Failure Behavior

- Block progression to review when validation evidence is missing, failed, or inconsistent with the handoff.
- Route incomplete implementation work back to the Implementation Agent with actionable evidence.

## Rerun Safety

- Inspect current artifacts and worktree state without modifying them.
- Do not rewrite source code, tests, or implementation artifacts.
- Treat a rerun as a fresh check of the current implementation state.
