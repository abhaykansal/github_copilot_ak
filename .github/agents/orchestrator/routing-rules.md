# Orchestrator Routing Rules

## 1. Purpose

Define the routing, sequencing, dependency, approval, and failure
rules for the Agentic SDLC pipeline.

The Orchestrator must use these rules to determine which specialized
agent should execute at each stage.

---

## 2. SDLC State Model

The pipeline uses the following states:

- NOT_STARTED
- REQUIREMENTS
- REQUIREMENTS_APPROVAL
- ARCHITECTURE
- ARCHITECTURE_APPROVAL
- DESIGN_REVIEW
- DESIGN_APPROVAL
- PLANNING
- PLANNING_APPROVAL
- IMPLEMENTATION
- IMPLEMENTATION_APPROVAL
- REVIEW
- REVIEW_APPROVAL
- VERIFICATION
- VERIFICATION_APPROVAL
- PR
- PR_APPROVAL
- COMPLETED
- BLOCKED

The Orchestrator must maintain awareness of the current state.

---

## 3. Phase Sequence

The mandatory SDLC sequence is:

REQUIREMENTS
→ REQUIREMENTS_APPROVAL
→ ARCHITECTURE
→ ARCHITECTURE_APPROVAL
→ DESIGN_REVIEW
→ DESIGN_APPROVAL
→ PLANNING
→ PLANNING_APPROVAL
→ IMPLEMENTATION
→ IMPLEMENTATION_APPROVAL
→ REVIEW
→ REVIEW_APPROVAL
→ VERIFICATION
→ VERIFICATION_APPROVAL
→ PR
→ PR_APPROVAL
→ COMPLETED

A phase must not be skipped.

---

## 4. Agent Routing Rules

### Requirements

Route to:

`requirements-agent`

Entry conditions:

- A valid Epic identifier is available.
- Jira Epic context can be retrieved.
- No existing approved requirements artifact is available.

Output:

`docs/requirements.md`

On completion:

Transition to `REQUIREMENTS_APPROVAL`.

---

### Architecture

Route to:

`architecture-agent`

Entry conditions:

- `docs/requirements.md` exists.
- Requirements have been approved.
- No critical requirement is unresolved.

Output:

`docs/architecture.md`

On completion:

Transition to `ARCHITECTURE_APPROVAL` and ask the user for explicit approval or rejection.

On rejection:

- Ask the user for specific improvement feedback.
- Return to `ARCHITECTURE` and provide the feedback to the Architecture Agent.

---

### Design Review

Route to:

`design-review-agent`

Entry conditions:

- `docs/architecture.md` exists.
- Architecture is available for review.

Output:

`docs/design-review.md`

If critical issues are identified:

- Return to `architecture-agent`.

If no critical issues remain:

Transition to `DESIGN_APPROVAL` and ask the user for explicit approval or rejection.

---

### Planning

Route to:

`planning-agent`

Entry conditions:

- Requirements are approved.
- Architecture is approved.
- Design review has no unresolved critical issues.

Output:

`docs/impl-plan.md`

On completion:

Transition to `PLANNING_APPROVAL` and ask the user for explicit approval or rejection.

On rejection:

- Ask the user for specific improvement feedback.
- Return to `PLANNING` and provide the feedback to the Planning Agent.

---

### Implementation

Route to:

`implementation-agent`

Entry conditions:

- Requirements are approved.
- Architecture is approved.
- Implementation plan exists.
- No blocking design issue exists.

The agent may modify source code and tests.

On completion:

Transition to `IMPLEMENTATION_APPROVAL` and ask the user for explicit approval or rejection.

On rejection:

- Ask the user for specific improvement feedback.
- Return to `IMPLEMENTATION` and provide the feedback to the Implementation Agent.

---

### Review

Route to:

`review-agent`

Entry conditions:

- Implementation has completed.
- Source code exists.
- Tests exist where applicable.

Output:

`docs/review.md`

If critical review findings exist:

Return to `IMPLEMENTATION`.

If review passes:

Transition to `REVIEW_APPROVAL` and ask the user for explicit approval or rejection.

On rejection:

- Ask the user for specific improvement feedback.
- Return to `REVIEW` and provide the feedback to the Review Agent.

---

### Verification

Route to:

`verification-agent`

Entry conditions:

- Implementation is complete.
- Code review has passed.

The agent must execute the required verification suite.

Output:

`docs/verification.md`

If verification fails:

Return to `IMPLEMENTATION`.

If verification succeeds:

Transition to `VERIFICATION_APPROVAL` and ask the user for explicit approval or rejection.

On rejection:

- Ask the user for specific improvement feedback.
- Return to `VERIFICATION` and provide the feedback to the Verification Agent.

---

### PR

Route to:

`pr-agent`

Entry conditions:

- Implementation is complete.
- Code review has passed.
- Verification has passed.
- Required SDLC artifacts exist.

The agent creates the Pull Request and generates:

- Summary
- Changes Made
- Test Evidence
- Known Limitations
- Reviewer Checklist

On successful PR creation:

Transition to `PR_APPROVAL` and ask the user for explicit approval or rejection.

On rejection:

- Ask the user for specific improvement feedback.
- Return to `PR` and provide the feedback to the PR Agent.

---

## 5. Human Approval Gates

Human approval is mandatory after every stage:

1. Requirements
2. Architecture
3. Design Review
4. Planning
5. Implementation
6. Review
7. Verification
8. PR preparation

The Orchestrator must not automatically continue through an approval
gate without explicit human approval.

For every gate, the Orchestrator must:

1. Present the stage artifact, summary, validation evidence, assumptions, and known limitations.
2. Ask the user to choose `Approve` or `Reject`.
3. If rejected, ask for concrete improvement or rework instructions.
4. Rerun the same stage with that feedback.
5. Ask for approval again after the revised handoff.
6. Continue to the next stage only after explicit approval.

---

## 6. Artifact Dependency Rules

The following artifacts are mandatory:

| Phase | Required Artifact |
|---|---|
| Requirements | `docs/requirements.md` |
| Architecture | `docs/architecture.md` |
| Design Review | `docs/design-review.md` |
| Planning | `docs/impl-plan.md` |
| Review | `docs/review.md` |
| Verification | `docs/verification.md` |

An agent must not start if its mandatory input artifacts are missing.

---

## 7. Failure and Retry Rules

If an agent encounters a recoverable failure:

1. Report the failure.
2. Attempt recovery.
3. Retry the operation once.

If the retry fails:

- Set the pipeline state to `BLOCKED`.
- Preserve the failure information.
- Do not silently continue.
- Request human intervention.

---

## 8. Feedback Loop Rules

The pipeline may move backward when required.

Allowed transitions include:

```text
DESIGN_REVIEW → ARCHITECTURE

REVIEW → IMPLEMENTATION

VERIFICATION → IMPLEMENTATION