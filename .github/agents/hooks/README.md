# Workflow Hooks

The hook folders correspond to Orchestrator Agent lifecycle points. They hold stage-specific Copilot hook instructions that the Orchestrator Agent applies before or after delegating to a specialized Copilot Agent.

All hooks inherit the orchestrator guardrails. Hooks must be idempotent, bounded to their lifecycle purpose, and safe to rerun. They must not silently mutate Jira, GitHub, the worktree, or deployment environments. Any failure blocks the associated stage and must be reported with actionable evidence.