# Design Review: SCRUM-8 User Registration Web Page

## Review Scope and Decision

- Reviewed: approved requirements `REQ-001` through `REQ-012`, `docs/architecture.md`, and `docs/architecture-diagram.md`.
- Review dimensions: traceability, simplicity, security, privacy, accessibility, operability, failure modes, maintainability, and testability.
- Decision: **Approved for Planning; no blocking or high-severity finding remains.**
- Human approval: **Pending Orchestrator gate.** This artifact is an independent design review, not human approval.

The design is proportionate for a client-only demonstration flow. It keeps registration data transient, prevents registration traffic and persistence, and isolates the existing Jira workflow and credentials from the browser runtime. Medium and low findings below are required planning follow-ups or explicit residual risks; they do not invalidate the approved client-only design.

## Traceability Assessment

All twelve requirements have a direct architecture decision, behavior/data-flow statement, and planned verification evidence:

| Requirements | Evidence in architecture | Review result |
| --- | --- | --- |
| `REQ-001` | `RegistrationPage`, initial browser-load step, DOM/browser render test | Covered |
| `REQ-002` | Local valid-submit transition, exact success text, clear/discard behavior, no I/O | Covered |
| `REQ-003` | Pure required-field policy and validator tests | Covered |
| `REQ-004` | First-name policy and validator tests | Covered |
| `REQ-005` | Last-name policy and validator tests | Covered |
| `REQ-006` | Email policy and validator tests | Covered |
| `REQ-007` | Password policy and validator tests | Covered |
| `REQ-008` | Age policy and boundary tests | Covered |
| `REQ-009` | Country whitelist policy and validator tests | Covered |
| `REQ-010` | Terms policy and validator/controller tests | Covered |
| `REQ-011` | Error aggregation, first-invalid focus, and value retention | Covered |
| `REQ-012` | Sequential corrected-submit transition and controller/browser test | Covered |

The architecture diagram is consistent with the prose: the registration branch has no application API and no database, cookie, or browser-storage write; the Jira branch is separate and unreachable from the browser bundle.

## Severity-Ranked Findings

### Medium

#### DR-001: Browser build boundary is not yet concrete

- Evidence: `package.json` exposes only the Node-oriented `tsc -p tsconfig.json` build; `tsconfig.json` uses `NodeNext` and `types: ["node"]`. The architecture acknowledges that a browser build entry and separate configuration are still needed.
- Risk: A rushed implementation could bundle Node/Jira modules, expose environment handling, or produce browser code that is not actually served or tested. This is primarily an implementability and credential-isolation risk.
- Owner: Architecture/Planning.
- Recommendation: Define a separate browser build configuration and output path before implementation. Add a build/test assertion that the browser entry imports no `src/jira`, `dotenv`, Node-only modules, or `.env` values, and that the existing CLI build remains green.
- Disposition: **Required planning follow-up; non-blocking for the approved design.**

#### DR-002: Deployment security controls are stated but not testable enough

- Evidence: The architecture requires HTTPS and a restrictive Content Security Policy, but leaves the policy and deployment verification to the chosen static host.
- Risk: The page could be deployed without HTTPS or with a permissive policy that permits unexpected script or network behavior, weakening the stated no-registration-request boundary.
- Owner: Planning/Deployment.
- Recommendation: Specify the static-host acceptance checks: HTTPS redirect, CSP allowing only the deployed assets and explicitly disallowing application connections as appropriate, and a browser test asserting no registration request and no storage write. Do not add third-party telemetry or remote assets without a new review.
- Disposition: **Required deployment acceptance criteria; non-blocking for planning.**

#### DR-003: Unexpected runtime failure behavior is optional

- Evidence: The failure-mode table says a generic non-sensitive failure state should be shown “if implemented.” Script-load failure leaves native HTML visible, but the resulting lack of interactive validation has no defined user-facing state.
- Risk: A runtime exception could leave users with an apparently usable form that cannot submit or explain the failure, and the behavior is difficult to assert consistently.
- Owner: Implementation/Planning.
- Recommendation: Choose a deterministic behavior before implementation: expose a generic non-sensitive status, disable submission when the controller is unavailable, and define reload recovery. Add a smoke test for the loaded-script and controller-error paths without logging form values.
- Disposition: **Required planning clarification; non-blocking because the approved requirements define validation/success behavior, not exception copy.**

### Low

#### DR-004: Name and email grammar need a canonical test policy

- Evidence: Requirements specify length/digit rules and reject repeated `@`, while the architecture additionally allows letters, spaces, apostrophes, and hyphens and calls exact wording an implementation detail. The full email grammar is not fixed.
- Risk: Different implementers could disagree on Unicode names, whitespace normalization, punctuation, or edge-case email addresses, producing inconsistent tests and user behavior.
- Owner: Requirements/Planning.
- Recommendation: Preserve the stated requirements, then record the exact normalization and regex/parser policy in the implementation plan with representative accepted and rejected examples. Do not broaden the supported country or password rules.
- Disposition: **Accepted planning refinement; no current traceability defect.**

#### DR-005: Accessibility coverage should include keyboard and announcement behavior

- Evidence: The architecture specifies stable labels, `aria-describedby`, `aria-invalid`, first-invalid focus, and a polite success region. It does not explicitly require keyboard-only traversal, focus after success, or announcement of aggregate validation state.
- Risk: Core field association is covered, but a keyboard or assistive-technology user could receive a less clear recovery path after submission.
- Owner: Implementation/Verification.
- Recommendation: Add accessibility checks for keyboard order, visible focus, focus on the first invalid field, an announced summary or status for invalid submission, and a sensible focus target after success. Keep error text field-specific as required.
- Disposition: **Recommended verification enhancement; non-blocking.**

## Accepted Tradeoffs

- **Client-only, no account creation:** This satisfies the epic and the explicit no-persistence constraint. It intentionally provides no identity, authorization, server-side validation, email delivery, or durable registration.
- **Transient in-memory state:** It minimizes data exposure and avoids storage deletion obligations. A reload loses entered values; this is acceptable because no recovery or persistence is required.
- **No telemetry by default:** Metadata-only events are described as optional, but the architecture correctly says not to add an unapproved telemetry platform. The simplest release should omit telemetry unless separately approved.
- **Browser password-manager behavior:** The application clears its controls/model and uses `autocomplete="new-password"`, but cannot guarantee how a browser or password manager retains suggestions. This is a residual platform behavior, not application persistence.
- **No backend failure path:** There is no remote registration operation in this release, so API availability, retries, and server-side registration errors are intentionally out of scope.

## Residual Risks and Controls

| Residual risk | Control or evidence required |
| --- | --- |
| Browser bundle accidentally includes Jira or secrets | Separate browser build, import-boundary check, and bundle inspection |
| Static deployment weakens HTTPS/CSP assumptions | Deployment acceptance checks and browser smoke test |
| Browser autofill/password-manager retention | Clear application state; document platform limitation; do not claim control over browser-managed data |
| Future scope silently adds real registration | Require a new approved requirement and server-side architecture review, as stated in AD-004/boundary rules |

## Handoff

Planning may proceed using `docs/architecture.md` as the baseline. Planning must resolve DR-001 through DR-003 into concrete tasks and verification criteria; DR-004 and DR-005 should be reflected in the implementation/test plan. If any follow-up changes the no-network, no-persistence, or Jira-isolation decisions, reopen this review with the revised architecture artifacts.

**Approval recommendation: APPROVE FOR PLANNING.** No blocking or high-severity design finding is unresolved. The Orchestrator must obtain the separate human approval before advancing to Planning.
