# Implementation Planning

## Purpose

Create an actionable plan that covers every approved requirement and gives implementation a clear sequence and validation strategy.

## When to Use

- After requirements, architecture, and design review are approved.
- When design changes require task coverage to be regenerated.
- When implementation needs a targeted plan rerun.

## Inputs

- `docs/requirements.md`.
- `docs/architecture.md`.
- `docs/design-review.md`.
- Repository structure, dependencies, and existing test conventions.

## Capability

- Decomposes work into ordered, independently understandable tasks.
- Links tasks to requirement IDs and affected paths.
- Defines dependencies, acceptance checks, tests, migration, and rollback considerations.

## Processing Rules

1. Read all approved upstream artifacts.
2. Identify the smallest tasks that deliver each requirement.
3. Assign requirement IDs, affected modules, dependencies, acceptance checks, and test strategy.
4. Include security, data protection, migration, and rollback work where required.
5. Verify complete requirement coverage and independently verifiable outcomes.

## Output Contract

- Write `docs/impl-plan.md`.
- Include ordered tasks, requirement mapping, dependencies, checks, tests, and risks.
- Return coverage, approval status, and unresolved planning questions.

## Error Handling

- Stop when upstream approval or requirement traceability is missing.
- Record untestable or ambiguous tasks as blockers.
- Regenerate stale task coverage after design changes.

## Constraints

- Do not plan unapproved scope.
- Do not conceal migration, rollback, security, or data risks.
- Do not copy the full requirements document into the plan.

## Example

```text
Task: Add Jira epic normalization
Requirements: REQ-001, REQ-002
Checks: unit test normalization and missing-field behavior
Dependency: Jira client contract
```
