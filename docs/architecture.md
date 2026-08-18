# Architecture: User Registration Web Page

## Status and Scope

- Source Epic: `SCRUM-8` (`User Registration Web Page`)
- Requirements: `REQ-001` through `REQ-012`, approved in `docs/requirements.md`
- Architecture status: ready for Design Review; human approval is still required
- Scope: a browser registration form with client-side validation and a transient success interaction
- Out of scope: account creation, authentication, email delivery, analytics containing form values, server APIs, databases, cookies, and client-side persistence

The repository currently hosts the Jira-driven Copilot workflow. Its `src/jira` modules remain responsible for Jira epic retrieval only. They are not dependencies of the registration page and must never receive registration fields.

## Architecture Decisions

### AD-001: Static client-only registration flow

Implement the page as a static browser client compiled from TypeScript and served by a static host. The form submits through a browser event handler to a local application service; there is no registration HTTP request. This is the smallest design that satisfies the explicit no-persistence constraint and maps to `REQ-001`, `REQ-002`, `REQ-003`, and `REQ-012`.

The current repository has no browser framework or bundler. The implementation should use the existing TypeScript toolchain and add a browser entry point, HTML, and CSS only as needed. A framework may be introduced only if the implementation plan establishes a concrete need.

### AD-002: Pure validation policy

Validation is a pure function over an in-memory form model. It returns field-keyed messages and never mutates the model, performs I/O, logs values, or depends on the DOM. This provides deterministic unit-test coverage for `REQ-003` through `REQ-011` and supports retaining valid values after an invalid submission.

Validation policy:

| Field | Rule |
| --- | --- |
| First Name | Required; at least 2 characters; no numeric characters |
| Last Name | Required; at least 2 characters; no numeric characters |
| Email | Required; one syntactically valid email address; reject multiple `@` characters such as `test@test.com@test.com` |
| Password | Required; at least 8 characters; at least one uppercase letter; at least one number |
| Age | Required integer from 18 through 100 inclusive |
| Country | Required value from India, United States, United Kingdom, Canada, Australia; reject the placeholder value |
| Terms & Conditions | Required boolean acceptance |

Names may contain letters, spaces, apostrophes, and hyphens, but may not contain digits. The exact user-facing wording is an implementation detail; every message must identify its field. This is an explicit assumption because the requirements define the constraints but not the copy or full name character set.

### AD-003: Local transient state only

The page owns a form model, field errors, submission status, and the current control values in memory. On success it displays exactly `Registration successful!`, clears the controls and model, and returns to an empty ready state. It must not use `localStorage`, `sessionStorage`, IndexedDB, cookies, URL parameters, server logging, or an API call for registration data. This directly enforces the constraint and `REQ-002`.

### AD-004: Existing Jira integration remains isolated

The Jira REST client and `EpicService` continue to serve the agent workflow. Dependency direction is one-way: workflow tooling may consume registration architecture documents, but the registration client does not import Jira modules, Jira configuration, `dotenv`, or Node-only APIs. This preserves the existing repository boundary and prevents credentials or registration data from crossing domains.

## Components and Responsibilities

| Component | Responsibility | Must not do |
| --- | --- | --- |
| `RegistrationPage` | Mount the form, labels, controls, error regions, and success status; wire accessible relationships | Validate rules or call Jira |
| `RegistrationFormController` | Read control values, invoke validation, retain transient state, render errors/status, clear after success | Persist values or make network requests |
| `RegistrationValidator` | Apply the policy in AD-002 and return all field errors in stable field order | Read DOM, log values, or mutate state |
| `RegistrationView` | Render field values, field-specific messages, aggregate status, and submit state | Own business rules or storage |
| `FormModel` | Typed in-memory representation of first name, last name, email, password, age, country, and terms acceptance | Escape the page boundary |
| `Jira workflow modules` | Retrieve `SCRUM-8` context for Copilot workflow stages | Participate in registration runtime |

The validator and controller are the primary unit-test seams. The view can be tested with DOM-level tests or browser smoke tests. No repository or database adapter exists in this design.

## Dependency Direction and Boundaries

```text
RegistrationPage -> RegistrationFormController -> RegistrationValidator
RegistrationPage -> RegistrationView
RegistrationFormController -> FormModel (in-memory)

Jira workflow CLI -> JiraClient -> Jira REST API
Jira workflow CLI -> EpicService -> JiraClient
```

The two branches are independent. The registration branch has no outbound application API. If a future product requirement introduces real account creation, it must be a new approved requirement and a new server-side architecture review; it cannot be added by changing the submit handler silently.

## Interface Contracts

The implementation should expose typed contracts equivalent to:

```ts
type Country = 'India' | 'United States' | 'United Kingdom' | 'Canada' | 'Australia';

interface RegistrationFormModel {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	age: string;
	country: Country | '';
	acceptedTerms: boolean;
}

type RegistrationErrors = Partial<Record<keyof RegistrationFormModel, string>>;

interface RegistrationValidator {
	validate(model: RegistrationFormModel): RegistrationErrors;
}
```

The submit boundary is a local event contract: prevent the browser's default navigation, snapshot controls into `RegistrationFormModel`, validate, render every error when invalid, or clear the model and set the success status when valid. There is no JSON payload and no network boundary for submitted data.

## Data Flow and State Transitions

1. The browser loads static HTML, CSS, and the registration bundle; all required controls are visible (`REQ-001`).
2. User input updates only the in-memory form model and the corresponding controls.
3. Submit prevents default navigation and passes a model snapshot to the pure validator.
4. If errors exist, the controller retains all control values, renders every field error, focuses the first invalid field, and sets an invalid status (`REQ-003`, `REQ-011`).
5. If no errors exist, the controller sets the success status, clears every control and the model, and performs no persistence or network operation (`REQ-002`).
6. A later submit follows the same path, so correcting all errors transitions the form from invalid back to success (`REQ-012`).

The status state should be one of `idle`, `invalid`, or `success`. A submit while invalid never clears valid values. A success transition clears the password as well as all other fields.

## Accessibility and Validation Presentation

Every control has a stable label and field identifier. Each error is associated with its control using `aria-describedby` and an invalid control uses `aria-invalid="true"`. The success message is exposed through a polite live status region. The country placeholder is disabled or otherwise not a valid model value. Error rendering must preserve the entered values of valid fields and must not reveal the password in status text, logs, or test diagnostics.

## Failure Modes and Recovery

| Failure | Behavior | Recovery |
| --- | --- | --- |
| Required or field rule failure | No navigation; render all applicable field messages; retain values | User edits fields and submits again |
| Multiple invalid fields | Aggregate errors rather than first-error short circuit | Correct each reported field; valid values remain |
| Invalid country placeholder | Treat as a validation error; do not accept submission | Select one of the five supported values |
| Browser script fails to load | Native HTML remains visible, but interactive validation may be unavailable | Deployment health check and browser smoke test catch the failure; fix asset delivery |
| Unexpected controller/view exception | Keep submitted data transient; show a generic non-sensitive failure state if implemented | Reload the page; do not log form values |
| Static asset or host outage | Page is unavailable | Hosting and deployment monitoring; no data recovery is needed because nothing is persisted |

There is no remote registration failure mode in this release because no remote submission exists.

## Security and Privacy

- Do not include Jira credentials, API tokens, `.env` values, or Node-only modules in the browser bundle.
- Treat all field values as untrusted input; render messages and values through DOM properties, not unsafe HTML interpolation.
- Use HTTPS in deployed environments and configure a restrictive Content Security Policy appropriate to the chosen static host.
- Do not emit form values, password values, email addresses, or full payloads to console logs, telemetry, URLs, cookies, storage, or referrer data.
- Use `autocomplete="new-password"` for the password field and clear the password after success or page teardown where practical. Browser password-manager behavior is outside application control.
- This page has no authentication or authorization boundary because it does not create an account or access protected data.

## Observability

Observability is intentionally metadata-only. Optional client events may record page load, validation failure count by field name, and successful local completion, but never field values, passwords, email addresses, or form payloads. A static-host availability check and a browser smoke test should verify that the page loads and that the success path remains local. If no telemetry platform is already approved, do not add one for this scope.

## Testing Strategy

- Validator unit tests: required fields, name length/digits, multiple-`@` email rejection, password composition, inclusive age boundaries, unsupported/default country, terms acceptance, and aggregation of multiple errors.
- Controller tests: invalid submission prevents success and preserves values; valid submission displays the exact success text and clears all values; corrected resubmission succeeds.
- View/browser tests: all controls and labels render, errors are associated with fields, first invalid focus is applied, and no registration request or storage write occurs.
- Build check: compile the browser entry and existing Node workflow without importing browser code into Jira modules.

## Deployment Assumptions

- The registration page is deployed as static assets behind HTTPS.
- The implementation will add or configure a browser build entry because the current `tsconfig.json` is NodeNext-oriented and the existing `start` script is a CLI.
- No server-side runtime, database, queue, secret, or environment variable is required for registration.
- The static host supplies fallback routing only if a future multi-page route is introduced; the current page can be served at a direct static path.
- The current Jira CLI deployment remains separate and continues to require its existing environment variables.

## Requirement Traceability

| Requirement | Architecture coverage | Verification evidence |
| --- | --- | --- |
| REQ-001 | `RegistrationPage` renders all named controls and status region | DOM/browser render test |
| REQ-002 | Local valid-submit transition shows exact success text, clears model/controls, performs no I/O | Controller test plus storage/network spy |
| REQ-003 | Validator returns a message for each missing required field | Validator tests |
| REQ-004 | Name policy rejects fewer than 2 characters and digits | Validator tests |
| REQ-005 | Last-name policy rejects fewer than 2 characters and digits | Validator tests |
| REQ-006 | Email policy requires one valid address and rejects repeated `@` | Validator tests |
| REQ-007 | Password policy requires 8 characters, uppercase, and number | Validator tests |
| REQ-008 | Age parser accepts only integers from 18 to 100 inclusive | Boundary tests for 17, 18, 100, and 101 |
| REQ-009 | Country whitelist rejects placeholder and unsupported values | Validator tests |
| REQ-010 | `acceptedTerms` must be true | Validator/controller tests |
| REQ-011 | Validator aggregates errors and controller retains values | Controller test with mixed valid/invalid model |
| REQ-012 | Corrected model follows the same valid success transition | Sequential controller/browser test |

## Assumptions, Risks, and Blockers

### Assumptions

- The product wants a demonstrable registration form only; no account is created in this epic.
- Static hosting and HTTPS are available for deployment.
- The five country labels are the canonical submitted values.
- User-facing validation copy and exact allowed non-numeric name punctuation can be finalized during planning without changing behavior.

### Risks

- The current Node-oriented TypeScript configuration does not yet define a browser build; implementation must add that boundary without coupling the CLI and page bundles.
- A future request for real registration would invalidate the no-persistence/no-network decision and require authentication, API, and data-retention design.

### Blockers

- No implementation blocker for the approved client-only requirements.
- Deployment host, browser build mechanism, and final visual design system are unspecified; these are planning assumptions to confirm before implementation, not reasons to invent a backend.

## Approval Recommendation

**Recommend approval for Design Review**, subject to confirming the static-host/build assumptions and the name-validation copy/punctuation policy. The design is implementable and testable for `REQ-001` through `REQ-012`, preserves the explicit no-persistence constraint, and keeps Jira workflow credentials and dependencies outside the registration runtime. This recommendation is not human approval; the Orchestrator must request the separate approval gate.
