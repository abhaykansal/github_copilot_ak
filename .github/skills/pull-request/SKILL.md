# Pull Request

## Purpose

Create reviewable PR content that accurately communicates verified user impact and implementation changes without publishing automatically.

## When to Use

- After review and verification artifacts are complete and approved.
- When a verified change needs a refreshed PR summary.
- After a user explicitly authorizes a publication workflow.

## Inputs

- Requirements, architecture, implementation, review, and verification artifacts.
- Changed-file summary, requirement coverage, commands, outcomes, risks, and limitations.
- Explicit publication authorization when applicable.

## Capability

- Summarizes user impact, implementation, requirement coverage, tests, commands, risks, limitations, and follow-ups.
- Produces concise PR-ready title and body content.
- Preserves traceability to verification evidence.

## Processing Rules

1. Confirm verification approval and resolution of review findings.
2. Read all completed handoff artifacts.
3. Summarize only evidence-supported claims.
4. Include commands run and their outcomes, plus known limitations and risks.
5. Invalidate and refresh the summary when earlier-stage work changes.

## Output Contract

- Return a concise PR title and body.
- Include user impact, changed areas, requirement coverage, tests, risks, limitations, and follow-ups.
- Return content to the user or an explicitly authorized publication workflow.

## Error Handling

- Refuse preparation when verification is not approved or review findings remain unresolved.
- Identify missing evidence instead of guessing.
- Route changed implementation back through verification before refreshing content.

## Constraints

- Do not include secrets, tokens, private personal data, or unverified claims.
- Do not create, merge, or publish a PR automatically.
- Keep the summary factual and avoid duplicating full design documents.

## Example

```text
Summary: Added traceable Jira requirement extraction.
Tests: npm run build; npm test
Limitations: Jira integration evidence unavailable without authorized credentials.
```
