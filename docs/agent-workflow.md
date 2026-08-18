# Agent Workflow

```text
Jira epic -> Requirements -> Architecture -> Design review -> Planning
    -> Implementation -> Code review -> Verification -> Pull request
```

Each specialized GitHub Copilot Agent consumes the previous artifact and writes its named handoff document. Verification is required before PR preparation.

The Orchestrator Agent sequences and delegates the stages directly using `routing-rules.md`. TypeScript provides deterministic Jira REST Epic retrieval only; it does not implement a second workflow engine or stage-agent registry. Hook files under `.github/agents/hooks/` provide lifecycle checks for the Orchestrator Agent.

After every stage, the Orchestrator presents the artifact, evidence, assumptions, limitations, and changed records to the user and asks for `Approve` or `Reject`. Approval advances to the next stage. Rejection requires improvement feedback and reruns the same specialized Agent; the workflow cannot advance until that revised handoff is approved.

When explicitly requested, the Requirements Agent can convert approved, independently testable requirements into Jira Stories. It must resolve the source Epic's project, parent relationship, and current sprint, show the complete payloads for user confirmation, then use Jira MCP only to create the Stories. Each created Story must be verified as a child of the same Epic and assigned to the Epic's sprint. Epic retrieval remains on the TypeScript Jira REST integration.
