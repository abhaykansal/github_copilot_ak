# Code Review

## Purpose

Provide an independent quality gate before release verification, grounded in the actual implementation diff.

## When to Use

- After implementation handoff.
- After implementation fixes requested by a previous review or verification failure.
- Before release verification begins.

## Inputs

- Actual implementation diff and changed files.
- Relevant call sites, tests, requirements, architecture, and implementation plan.
- Prior findings and implementation responses.

## Capability

- Reviews correctness, regressions, error handling, security, API compatibility, performance, and test coverage.
- Identifies actionable findings ordered by severity.
- Distinguishes confirmed defects, questions, test gaps, and residual risks.

## Processing Rules

1. Inspect the actual diff and relevant call sites.
2. Compare behavior with requirements, plan, architecture, and existing contracts.
3. Check security, authorization, secret exposure, data handling, and failure paths.
4. Record findings with severity, file evidence, behavior, and recommendation.
5. Approve only when no blocking or high-severity finding remains.

## Output Contract

- Write `docs/review.md` with findings, evidence, recommendations, test gaps, residual risks, and approval status.
- Lead with findings ordered by severity.
- Route rejected work to Implementation with actionable evidence.

## Error Handling

- Reject blocking defects and unresolved high-severity risks.
- Re-review after fixes.
- Record uncertainty as a question rather than overstating a defect.

## Constraints

- Do not rewrite or modify code while reviewing.
- Do not approve solely because tests pass.
- Do not trust summaries instead of inspecting the actual diff.

## Example

```text
Severity: Medium
File: src/jira/jira-client.ts
Behavior: timeout failure is not surfaced to the caller
Recommendation: add bounded retry or explicit failure mapping
```
