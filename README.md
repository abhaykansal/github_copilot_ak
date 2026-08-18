# GitHub AI Capstone

A TypeScript foundation for coordinating GitHub Copilot agents from Jira epic context.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run build
npm run build:browser
npm test
```

The client-only registration page is the static `public/index.html` artifact. Build it with `npm run build:browser` and serve `public/` behind HTTPS. The page uses no registration API, browser storage, cookies, telemetry, or Jira modules. Static deployment must provide an HTTPS redirect and preserve the restrictive same-origin CSP in the page. A browser password manager may retain its own autofill suggestions; application state is cleared after successful local completion.

### Static deployment acceptance checks

- Serve the page over HTTPS and redirect or reject HTTP requests before they reach the static asset.
- Configure the host response headers with a policy equivalent to `default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'self';`. Keep the HTML policy as defense in depth, but prefer the host header for production enforcement.
- Do not add third-party scripts, fonts, telemetry, registration endpoints, or remote asset origins without a new architecture review.
- Verify the deployed artifact loads its own assets, submits invalid data without navigation, succeeds locally with `Registration successful!`, writes neither browser storage nor cookies, and emits no registration request.

Set Jira credentials in `.env`, including `JIRA_EPIC_KEY`, then run `npm start` to retrieve and print the Epic context used by the Requirements Agent.

The target GitHub repository for PR preparation is `abhaykansal/github_copilot_ak`. PR creation still requires explicit approval and GitHub authentication.

The agent workflow is documented in [docs/agent-workflow.md](docs/agent-workflow.md).

## MCP Servers

Workspace MCP servers are configured in [.vscode/mcp.json](.vscode/mcp.json) for GitHub and Jira. The GitHub MCP server uses OAuth: start it from VS Code's MCP server controls and complete the browser sign-in flow. VS Code will request authentication when each remote server is started. Do not add PATs, Jira API tokens, or other credentials to this file.

The Orchestrator Agent must continue to retrieve Jira Epics through the TypeScript Jira REST integration. Jira MCP is available for Jira operations such as Story creation only when explicitly required.

## Workflow

The Orchestrator Agent delegates directly to the eight specialized Copilot Agents in the order documented in [docs/agent-workflow.md](docs/agent-workflow.md). Agents write handoff artifacts under `docs/`, while TypeScript is limited to Jira REST Epic retrieval. Live Jira retrieval requires authorized Jira credentials and a reachable Jira instance.

When the user explicitly requests Story creation, the Requirements Agent previews Story payloads, waits for confirmation, and then uses Jira MCP to create each Story under the source Epic in the Epic's resolved sprint. It verifies the returned Story keys and avoids duplicate retries. Jira MCP is not used for Epic retrieval.
