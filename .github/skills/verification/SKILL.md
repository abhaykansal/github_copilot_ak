# Verification

## Purpose

Verify the approved implementation against requirements and establish a release evidence gate.

## When to Use

- After code review approval.
- After implementation fixes requested by review or verification.
- Before pull-request preparation.

## Inputs

- Requirements, implementation diff and handoff, review findings, and review approval.
- Available build, unit, integration, typecheck, lint, and workflow commands.
- Authorized non-production environment configuration.

## Capability

- Runs applicable validation commands.
- Maps results to `REQ-###` identifiers.
- Distinguishes passing, failed, skipped, unavailable, and flaky checks.
- Records environment limitations and residual risks.

## Processing Rules

1. Read requirements, implementation evidence, review findings, and the actual diff.
2. Select checks applicable to the changed behavior.
3. Run build, unit, integration, typecheck, lint, and workflow checks as available.
4. Record exact commands and outcomes.
5. Approve only when all applicable requirements have passing evidence and no blocking review finding remains.

## Output Contract

- Write `docs/verification.md` with commands, outcomes, requirement evidence, limitations, risks, and approval status.
- Return reproducible evidence for every applicable requirement.
- Route failures to Implementation with the failing evidence.

## Error Handling

- Treat missing credentials and unavailable external systems as limitations, not passes.
- Stop approval for failed required checks or unresolved blocking findings.
- Rerun relevant checks and the broader suite after fixes.

## Constraints

- Do not use production credentials or mutate external systems without authorization.
- Redact secrets and sensitive data from logs and artifacts.
- Do not claim evidence for commands that were not run.

## Example

```text
REQ-001: PASS - unit tests in tests/unit/jira-client.test.ts
REQ-002: LIMITED - Jira integration unavailable without authorized credentials
Verdict: not approved until required evidence is complete
```
