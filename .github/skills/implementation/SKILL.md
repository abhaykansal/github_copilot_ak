# Implementation

## Purpose

Deliver the approved change while preserving public contracts, repository conventions, and traceable validation evidence.

## When to Use

- After an implementation plan is approved.
- When a rejected review or verification result routes work back for correction.
- When a targeted implementation rerun is requested.

## Inputs

- `docs/impl-plan.md`, `docs/requirements.md`, and `docs/architecture.md`.
- Current worktree, source, tests, configuration, and existing implementation evidence.

## Capability

- Implements planned tasks in dependency order.
- Adds focused regression tests for changed behavior.
- Runs narrow validation after each substantive edit and broader applicable checks before handoff.

## Processing Rules

1. Inspect the current worktree and identify completed or partial tasks.
2. Implement only the next approved task using existing project patterns.
3. Add or update focused tests.
4. Run the narrowest relevant test, build, typecheck, or lint command.
5. Reconcile changes with requirements and report deviations before continuing.

## Output Contract

- Produce source and test changes for approved tasks.
- Report changed files, commands, outcomes, requirement coverage, deviations, and blockers.
- Provide an implementation handoff for code review.

## Error Handling

- Stop approval when validation fails, the plan is incomplete, or a required decision is missing.
- Report plan deviations and unresolved blockers explicitly.
- Route design or scope questions upstream instead of improvising.

## Constraints

- Preserve user changes and public contracts.
- Do not hard-code secrets, weaken controls, disable tests, or use destructive Git commands.
- Keep edits focused and within approved scope.

## Example

```text
Task completed: Jira response normalization
Validation: npm test -- jira-client.test.ts
Deviation: none
Handoff: ready for code review
```
