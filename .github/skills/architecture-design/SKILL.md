# Architecture Design

## Purpose

Turn approved requirements into a proportionate, secure, testable architecture that implementation can follow.

## When to Use

- After requirements are approved and before design review.
- When architecture must be refreshed after requirement changes.
- When a design-review finding requires a documented architecture decision.

## Inputs

- `docs/requirements.md`.
- Existing source, tests, configuration, and repository conventions.
- Relevant integration, deployment, security, and operational constraints.

## Capability

- Defines component responsibilities and dependency direction.
- Documents interfaces, data flow, persistence, external integrations, security boundaries, failure behavior, observability, and deployment assumptions.
- Updates the architecture relationship diagram when needed.

## Processing Rules

1. Read and trace the approved requirements.
2. Inspect existing project patterns before introducing abstractions or dependencies.
3. Map each major decision to a requirement or explicitly label it as an assumption.
4. Identify security, failure, data, and operational implications.
5. Record decisions and rationale in the architecture artifacts.

## Output Contract

- Produce `docs/architecture.md` with decisions, rationale, traceability, assumptions, and risks.
- Update `docs/architecture-diagram.md` when relationships change.
- Return artifact paths, decision coverage, unresolved risks, and approval status.

## Error Handling

- Record missing requirements or unresolved design choices rather than guessing.
- Reject architecture that is unimplementable, untestable, insecure, or untraceable.
- Regenerate affected artifacts after upstream changes or review corrections.

## Constraints

- Do not introduce credentials, insecure defaults, undocumented dependencies, or unnecessary data collection.
- Address authentication, authorization, secret handling, validation, and failure behavior where applicable.
- Keep the design within approved scope.

## Example

```text
Decision: Jira access remains behind JiraClient.
Traceability: REQ-002.
Assumption: Jira credentials are supplied through environment configuration.
```
