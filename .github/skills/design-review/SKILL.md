# Design Review

## Purpose

Determine whether the architecture and affected workflows are traceable, safe, operable, maintainable, and ready for implementation planning.

## When to Use

- After architecture artifacts are produced.
- Before implementation planning begins.
- When architecture or workflow changes require a renewed quality gate.

## Inputs

- `docs/requirements.md`.
- `docs/architecture.md` and `docs/architecture-diagram.md`.
- Affected workflows, prior findings, and design decisions.

## Capability

- Checks requirement coverage, simplicity, security, privacy, accessibility, operability, failure modes, maintainability, and testability.
- Separates blocking findings from accepted tradeoffs.
- Produces actionable review decisions.

## Processing Rules

1. Compare requirements with architecture decisions and affected workflows.
2. Inspect security, data handling, external dependencies, costs, failure modes, and testability.
3. Record each finding with severity, evidence, owner, recommendation, and disposition.
4. Document accepted tradeoffs with explicit decision evidence.
5. Approve only when no blocking finding remains.

## Output Contract

- Write `docs/design-review.md` with findings, tradeoffs, recommendations, risks, and approval status.
- Return a clear approved or rejected decision.
- Route rejected findings to Architecture or Planning with actionable evidence.

## Error Handling

- Reject insecure defaults, missing authorization or secret handling, excessive data collection, unbounded costs, or untestable dependencies.
- Reopen the review after corrective changes.
- Record uncertainty as a question rather than a confirmed defect.

## Constraints

- Do not implement changes during review.
- Do not approve based only on document completeness or green tests.
- Do not accept unresolved high-severity risks without explicit decision evidence.

## Example

```text
Severity: High
Evidence: External Jira dependency has no timeout or failure path.
Recommendation: Define timeout, retry, and user-visible failure behavior.
Disposition: Blocking
```
