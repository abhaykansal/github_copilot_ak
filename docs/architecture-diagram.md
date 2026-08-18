# Architecture Diagram: User Registration Web Page

The registration page is a static client-only flow. The Jira workflow branch is shown separately to make the security and dependency boundary explicit.

```mermaid
flowchart LR
  subgraph Browser[Browser: static registration client]
    Page[Registration Page]
    Controller[Form Controller]
    Model[Transient in-memory Form Model]
    Validator[Pure Registration Validator]
    View[View and Accessible Error Renderer]
    Status[Success or Validation Status]

    Page --> Controller
    Controller --> Model
    Controller --> Validator
    Validator --> Errors[Field-keyed Errors]
    Errors --> View
    Controller --> View
    View --> Status
    Controller -->|valid submit: clear and discard| Model
  end

  subgraph StaticHost[Static HTTPS Host]
    Assets[HTML, CSS, browser bundle]
  end

  Assets --> Page
  Browser -.->|no registration request| Network[(No application API)]
  Browser -.->|no writes| Storage[(No database, cookie, or browser storage)]

  subgraph Workflow[Existing Jira workflow, separate runtime]
    Agents[Copilot Agent Workflow]
    Context[epic-context.md]
    EpicService[Epic Service]
    JiraClient[Jira Client]
    JiraAPI[Jira REST API]
    Agents --> Context
    Context --> EpicService
    EpicService --> JiraClient
    JiraClient --> JiraAPI
  end

  Browser -.-x Workflow
```

## Key Relationships

- The page owns transient form state and invokes only the pure validator and local view/controller components.
- A valid submit produces the success status and discards the model; it does not cross a network or persistence boundary.
- Validation errors flow back to field-specific accessible regions, while valid control values remain in the form.
- The Jira client is used only by the existing Copilot workflow and is intentionally unreachable from the browser registration bundle.
