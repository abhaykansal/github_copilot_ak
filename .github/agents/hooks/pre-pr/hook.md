# Pre-PR Hook

## Purpose

Ensure pull-request preparation is based only on verified, approved work.

## Trigger

Run before the PR Agent starts.

## Required Checks

- Confirm `docs/verification.md` exists and is approved.
- Confirm all applicable requirements have passing evidence or explicitly documented limitations.
- Confirm `docs/review.md` has no unresolved blocking finding.
- Confirm the implementation, requirement, and verification artifacts refer to the same current change.
- Confirm no earlier-stage rerun has invalidated downstream artifacts.

## Failure Behavior

- Block PR preparation when verification is missing, rejected, stale, or incomplete.
- Route failures back to Verification or the responsible earlier stage with actionable evidence.

## Rerun Safety

- Read current workflow state and artifacts on every run.
- Do not create, publish, merge, or modify a pull request.
- Regenerate the summary when verified inputs change.
