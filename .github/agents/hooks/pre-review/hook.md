# Pre-Review Hook

## Purpose

Prepare an independent and reviewable implementation baseline.

## Trigger

Run before the Review Agent starts.

## Required Checks

- Confirm implementation approval and the presence of the implementation handoff.
- Confirm the actual diff, changed files, relevant call sites, and focused tests are available.
- Confirm upstream requirements, architecture, and plan artifacts are available for traceability.
- Identify any unresolved implementation deviation or failed validation that must block review.

## Failure Behavior

- Block review when the diff or required upstream evidence is unavailable.
- Route unresolved implementation issues to Implementation instead of asking Review to repair them.

## Rerun Safety

- Perform read-only checks against the current state.
- Do not modify the worktree or pre-classify findings as approved.
- Recheck all inputs after implementation fixes.
