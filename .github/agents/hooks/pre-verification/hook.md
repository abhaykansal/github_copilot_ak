# Pre-Verification Hook

## Purpose

Ensure verification starts from an approved implementation review and complete evidence baseline.

## Trigger

Run before the Verification Agent starts.

## Required Checks

- Confirm `docs/review.md` exists and has no unresolved blocking or high-severity finding.
- Confirm the implementation handoff and actual diff are available.
- Confirm requirements and applicable test or build commands are identifiable.
- Confirm known environment limitations are recorded without being treated as passing evidence.

## Failure Behavior

- Block verification when review approval is missing or required evidence is unresolved.
- Route code defects to Implementation and review defects to Review with the failing evidence.

## Rerun Safety

- Reinspect current artifacts after every implementation or review correction.
- Do not use production credentials or mutate external systems.
- Do not modify verification results before the verification agent runs.
