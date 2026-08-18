# Implementation Plan: SCRUM-8 User Registration Web Page

## Plan Status

- Source epic: `SCRUM-8` (`User Registration Web Page`)
- Inputs: approved `docs/requirements.md`, `docs/architecture.md`, and `docs/design-review.md`
- Scope: static client-only registration page with transient in-memory state
- Approval state: **Ready for Orchestrator review; human approval remains pending at the Orchestrator gate.**
- Explicitly out of scope: account creation, authentication, registration API calls, databases, cookies, browser storage, analytics containing form values, and changes to Jira workflow behavior

## Execution Principles

1. Keep the browser registration branch independent from `src/jira/**`, `dotenv`, Node-only APIs, and `.env` values.
2. Build validation as a pure, deterministic module before wiring the DOM.
3. Preserve all entered values on invalid submission; clear every value, including the password, only after valid local completion.
4. Render user-controlled values and messages through DOM properties/text content, never unsafe HTML interpolation.
5. Do not add telemetry or remote assets unless separately approved.

## Ordered Tasks

### T-001: Establish the browser build boundary

- Requirements: `REQ-001` through `REQ-012` (enabling task)
- Affected paths/modules: `package.json`, `tsconfig.json`, new `tsconfig.browser.json`, new `src/registration/**`, new static page/output path such as `public/**` and `dist/browser/**`
- Dependencies: none
- Work: Define a browser compilation entry and output that is separate from the existing NodeNext CLI build. Keep the current `npm run build` path green and add explicit scripts for browser build and, if needed, local static serving.
- Expected outcome: The browser entry can compile without importing `src/jira/**`, `dotenv`, Node built-ins, credentials, or server APIs.
- Acceptance checks: Run the existing CLI build; run the browser build; inspect the browser dependency graph/output for Jira, `dotenv`, Node-only imports, `.env` content, and registration network code; confirm the existing `start` command remains unchanged.
- Test strategy: TypeScript compile checks plus a static import-boundary/bundle inspection test or script.
- Security/privacy: Treat any boundary violation as a blocking failure; no secrets or form fields may enter browser assets.
- Rollback: Remove only the browser config/scripts/assets and restore the prior CLI build files; do not alter Jira modules.

### T-002: Define typed transient form contracts and canonical field policy

- Requirements: `REQ-001` through `REQ-012` (shared contract)
- Affected paths/modules: new `src/registration/form-model.ts` or equivalent model/types module; focused unit tests
- Dependencies: `T-001`
- Work: Define the typed form model, supported-country union/list, keyed error shape, and `idle`/`invalid`/`success` status values. Record the normalization and grammar policy used by implementation and tests: trim surrounding whitespace for text fields; names allow letters, spaces, apostrophes, and hyphens, require at least two characters after trimming, and reject digits; email must be one syntactically valid address with exactly one `@`; age is represented as submitted text until validation.
- Expected outcome: All downstream modules use one stable, testable contract without persisting or escaping the page boundary.
- Acceptance checks: Type-level checks compile; supported countries are exactly India, United States, United Kingdom, Canada, and Australia; no storage, I/O, logging, or DOM dependency exists in the model module.
- Test strategy: Unit tests for country constants, status transitions as types, and representative name/email grammar examples, including accepted apostrophe/hyphen names and rejected repeated-`@` email.
- Security/privacy: Password remains an in-memory field only and is excluded from error/status contracts.
- Rollback: Revert the new contract module and tests without affecting existing Jira types.

### T-003: Implement the pure registration validator

- Requirements: `REQ-003`, `REQ-004`, `REQ-005`, `REQ-006`, `REQ-007`, `REQ-008`, `REQ-009`, `REQ-010`, `REQ-011`
- Affected paths/modules: new `src/registration/registration-validator.ts`; `tests/unit/registration-validator.test.ts`
- Dependencies: `T-002`
- Work: Implement pure validation that returns all field-keyed errors in stable form order. Cover required values, name length/digits/grammar, single-address email syntax, password length/uppercase/number, integer age range, country whitelist/placeholder rejection, and accepted terms.
- Expected outcome: Validation has no DOM access, mutation, I/O, logging, or first-error short circuit.
- Acceptance checks: Unit suite proves required messages identify fields; rejects `test@test.com@test.com`, names under two characters or containing digits, passwords missing each rule, ages 17/101/non-integers, placeholder/unsupported countries, and unchecked terms; accepts age 18 and 100 and valid representative input; aggregate errors include every invalid field.
- Test strategy: Table-driven unit tests with boundary and mixed-validity cases.
- Security/privacy: Do not include password or email values in assertion descriptions, errors, logs, or snapshots.
- Rollback: Revert validator and its tests; no runtime wiring exists yet.

### T-004: Implement controller state and deterministic failure recovery

- Requirements: `REQ-002`, `REQ-003`, `REQ-011`, `REQ-012`
- Affected paths/modules: new `src/registration/registration-form-controller.ts`; `tests/unit/registration-form-controller.test.ts`
- Dependencies: `T-002`, `T-003`
- Work: Add the controller that snapshots controls into the model, prevents default navigation, invokes the validator, retains values on invalid submission, focuses the first invalid control, and transitions to success only for a valid model. Define DR-003 behavior: if controller/view setup or submit handling throws, expose a generic non-sensitive failure status, disable submission while unavailable, and provide reload as the recovery path.
- Expected outcome: Invalid, corrected, successful, and unexpected-error paths are deterministic and local.
- Acceptance checks: Invalid submit cannot show success or navigate; all errors render; valid values remain after mixed invalid input; corrected resubmission clears model/controls and displays exactly `Registration successful!`; success clears password; controller failure does not expose field values and leaves submit unavailable.
- Test strategy: Unit tests using a small view/control seam and a controlled thrown-exception case; sequential invalid-then-corrected submission test.
- Security/privacy: No request, storage write, URL mutation, console logging, or telemetry payload is allowed on any path.
- Rollback: Disable the controller integration and retain the validator tests if an implementation defect blocks page wiring.

### T-005: Build the accessible static page and view rendering

- Requirements: `REQ-001`, `REQ-003`, `REQ-009`, `REQ-010`, `REQ-011`
- Affected paths/modules: new `public/index.html` (or approved static equivalent), new `public/styles.css`, new `src/registration/registration-view.ts`, new `src/registration/registration-page.ts`
- Dependencies: `T-001`, `T-002`, `T-004`
- Work: Render labeled First Name, Last Name, Email, Password, Age, Country, Terms & Conditions, and Submit controls. Add disabled `Select Country` placeholder, stable IDs, field error regions, `aria-describedby`, `aria-invalid`, a polite status/live region, visible focus styling, and a non-sensitive aggregate invalid status. Wire the view to the controller without embedding business rules.
- Expected outcome: The initial page is usable with native HTML fallback, and validation feedback is associated with the correct controls.
- Acceptance checks: DOM/browser render test finds every required label/control; every error is associated with its field; first invalid focus is visible and deterministic; keyboard order follows the form; success and generic failure statuses are announced; no user value is rendered through unsafe HTML.
- Test strategy: DOM-level tests for structure/ARIA plus a keyboard browser smoke test for tab order, submit, invalid recovery, and success focus target.
- Accessibility follow-up: Verify keyboard-only traversal, visible focus, first-invalid focus, announced aggregate invalid state, and a sensible focus target after success.
- Rollback: Revert page/view assets while leaving pure model/validator/controller tests available for isolated diagnosis.

### T-006: Wire the browser entry and success/reset lifecycle

- Requirements: `REQ-001`, `REQ-002`, `REQ-012`
- Affected paths/modules: new `src/registration/browser-entry.ts`; browser HTML script reference; browser build configuration from `T-001`
- Dependencies: `T-004`, `T-005`
- Work: Mount the registration page on load, handle script-load/controller availability state, and implement the exact local success lifecycle: show `Registration successful!`, clear all controls/model, and return to a ready state without an HTTP request.
- Expected outcome: The compiled page works when served as static assets and has deterministic recovery if the script/controller is unavailable.
- Acceptance checks: Direct page load renders the form; valid submit shows exact success text and empty controls; script/controller failure disables submit and shows generic recovery text; reload restores the initial state; no registration request is observed.
- Test strategy: Browser smoke tests against the built static output, including loaded-script, invalid, corrected, success, and controlled runtime-failure paths.
- Security/privacy: Verify no form data appears in URLs, console output, network bodies, storage, cookies, referrer metadata, or telemetry.
- Rollback: Repoint the static host to the previous page/build artifact; no server-side migration or data recovery is required.

### T-007: Add browser build, CLI regression, and dependency-boundary checks

- Requirements: `REQ-001` through `REQ-012` (integration gate)
- Affected paths/modules: `package.json`, `tsconfig.browser.json`, browser entry/output, `tests/integration/**` or `tests/unit/browser-build.test.ts`
- Dependencies: `T-001` through `T-006`
- Work: Make the build commands reproducible and assert that the registration branch and Jira CLI branch remain separate. Keep any browser-test dependency scoped to development tooling and document its invocation.
- Expected outcome: Both products compile independently, and a browser bundle cannot accidentally acquire Jira credentials or Node workflow code.
- Acceptance checks: `npm run build`, browser build, and `npm test` pass; browser bundle/import inspection passes; registration tests pass without requiring Jira credentials; existing Jira unit tests remain unchanged and green.
- Test strategy: Full unit suite, browser build check, dependency/import boundary check, and a clean-install check using the lockfile/package manifest.
- Rollback: Remove new scripts/test dependencies and browser build config while preserving the existing CLI commands.

### T-008: Define HTTPS/CSP static deployment controls and verify the deployed artifact

- Requirements: `REQ-001`, `REQ-002`, `REQ-003`, `REQ-011`, `REQ-012` (deployment behavior)
- Affected paths/modules: deployment documentation/configuration for the chosen static host; `public/**`; browser smoke-test configuration; no backend files
- Dependencies: `T-006`, `T-007`; static host selection must be confirmed before execution
- Work: Configure HTTPS-only delivery with redirect from HTTP, a restrictive CSP allowing only the page's own static assets and disallowing registration connections, and no unapproved third-party scripts/fonts/telemetry. Record host-specific checks rather than assuming local behavior proves deployment behavior.
- Expected outcome: The deployed page satisfies the architecture's HTTPS/CSP assumptions and preserves the no-network/no-persistence boundary.
- Acceptance checks: Deployment serves over HTTPS; HTTP redirects or is rejected; response headers contain the approved CSP; browser smoke test loads the page, exercises invalid/corrected/success paths, observes no registration request, and observes no storage write; static asset failures are detectable.
- Test strategy: Header check plus Playwright/browser smoke test against the deployed URL or staging static host; classify unavailable hosting as an environmental limitation, not a pass.
- Security/privacy: CSP and HTTPS checks are release gates; do not weaken CSP to make tests pass and do not introduce remote assets without review.
- Rollback: Revert static asset/configuration deployment to the last known-good artifact; because no registration data is persisted, rollback has no data migration step.

### T-009: Document operational boundaries and handoff evidence

- Requirements: `REQ-002`, `REQ-011`, `REQ-012` and all security/accessibility constraints
- Affected paths/modules: `README.md` or focused deployment documentation; `docs/verification.md` in the later verification stage; final changed-file list
- Dependencies: `T-007`, `T-008`
- Work: Document local build/test commands, static deployment assumptions, CSP/HTTPS checks, no-persistence/no-registration-network behavior, browser password-manager limitation, runtime failure recovery, and the requirement that future real registration needs a new approved architecture review.
- Expected outcome: The implementation handoff contains reproducible evidence and does not imply that a demo form creates an account.
- Acceptance checks: Documentation names the build commands and environment prerequisites without secrets; verification evidence maps checks to `REQ-001` through `REQ-012`; unresolved host or browser limitations are explicitly marked unavailable/skipped rather than passing.
- Test strategy: Documentation review against the requirement coverage table and executed command output.
- Rollback: Revert documentation independently; no runtime behavior changes.

## Requirement Coverage

| Requirement | Planned task coverage | Primary evidence |
|---|---|---|
| `REQ-001` | `T-005`, `T-006`, `T-008` | DOM/render and deployed browser smoke tests |
| `REQ-002` | `T-004`, `T-006`, `T-008` | Controller and browser success/reset tests; no-I/O assertion |
| `REQ-003` | `T-003`, `T-004`, `T-005` | Required-field validator and DOM error tests |
| `REQ-004` | `T-002`, `T-003` | Name grammar/length/digit unit tests |
| `REQ-005` | `T-002`, `T-003` | Last-name grammar/length/digit unit tests |
| `REQ-006` | `T-002`, `T-003` | Email grammar and repeated-`@` unit tests |
| `REQ-007` | `T-003` | Password composition unit tests |
| `REQ-008` | `T-003` | Age integer and 17/18/100/101 boundary tests |
| `REQ-009` | `T-002`, `T-003`, `T-005` | Exact country whitelist and placeholder tests |
| `REQ-010` | `T-003`, `T-004`, `T-005` | Terms validator/controller and accessible error tests |
| `REQ-011` | `T-003`, `T-004`, `T-005`, `T-008` | Aggregated errors, value retention, and browser recovery tests |
| `REQ-012` | `T-004`, `T-006`, `T-008` | Sequential corrected-submit and deployed success tests |

Every approved requirement has at least one implementation task and at least one executable acceptance check.

## Cross-Cutting Security, Privacy, and Accessibility Gates

- Browser output must contain no Jira credentials, `.env` values, `dotenv`, Node built-ins, Jira imports, or registration payload/network code.
- No field value, especially password or email, may be logged, stored, placed in a URL, sent as telemetry, or included in failure/status text.
- Valid submission clears the in-memory model and every control, including password; browser/password-manager autofill behavior is documented as a platform limitation.
- All controls have stable labels and IDs; errors use `aria-describedby` and `aria-invalid`; status regions are announced; focus behavior is tested with keyboard interaction.
- HTTPS, HTTP redirect behavior, CSP headers, same-origin asset loading, and absence of registration/storage requests are deployment acceptance gates.

## Risks, Dependencies, and Rollback Summary

| Risk/dependency | Control | Rollback |
|---|---|---|
| Existing NodeNext config is not a browser build | Isolate `tsconfig.browser.json`, entry, output, and import-boundary checks in `T-001`/`T-007` | Remove browser boundary without changing CLI build |
| Static host or HTTPS/CSP policy is unavailable | Confirm host before `T-008`; mark unavailable checks explicitly in verification | Revert to prior static artifact/configuration |
| Runtime exception leaves an apparently usable form | Deterministic generic failure status and disabled submit in `T-004`/`T-006`; reload recovery smoke test | Revert browser artifact; no data migration |
| Name/email grammar ambiguity | Canonical trim/grammar examples in `T-002`; do not broaden product rules | Adjust validator/copy and focused tests only, pending product clarification |
| Accessibility behavior differs by browser/assistive technology | Keyboard and announcement checks in `T-005` and `T-008`; record browser limitations | Revert view changes independently |
| Future scope requests real registration | Require new approved requirements and server-side architecture review | Do not retrofit an API into this page |

## Handoff and Approval Recommendation

**Recommendation: APPROVE FOR IMPLEMENTATION PLANNING HANDOFF, subject to the Orchestrator's human approval gate.** The plan covers `REQ-001` through `REQ-012`, resolves required medium findings `DR-001`, `DR-002`, and `DR-003` into ordered tasks, and includes the low-risk `DR-004` grammar and `DR-005` accessibility follow-ups. No source code is implemented by this artifact. The next gate is human approval by the Orchestrator before the Implementation Agent executes `T-001` onward.
