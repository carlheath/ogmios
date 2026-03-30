# Agents System

Agents are autonomous workers that run as subprocesses. They handle research-heavy tasks independently while the main context focuses on synthesis and user interaction.

## Principle

**Agents GATHER, main context SYNTHESIZES.**

Use agents when a task requires >10 file reads, web searches, or would flood the main context window with raw data.

## Available Agents

| Agent | Purpose | Model |
|-------|---------|-------|
| code-engineer | Code review, bug detection, best practices | sonnet |
| security-engineer | OWASP security audit, vulnerability scanning | sonnet |
| test-engineer | Test coverage, test writing, edge cases | sonnet |
| academic-researcher | Literature review, source finding | sonnet |
| ml-researcher | ML model/paper/dataset research | sonnet |
| ux-researcher | Design patterns, accessibility, user testing | sonnet |
| person-researcher | Professional background research | sonnet |

## How Agents Work

1. Main context identifies a research-heavy subtask
2. Launches agent via the Agent tool with a clear prompt
3. Agent works independently (reads files, searches web, etc.)
4. Agent returns a summary to the main context
5. Main context synthesizes the result for the user

## Agent Definitions

Each agent is defined in `~/.claude/agents/<name>.md`:

```yaml
---
name: agent-name
description: What this agent does
model: sonnet
memory: project
maxTurns: 25
---

[Detailed instructions for the agent's behavior]
```

### Key Fields

- **model**: Which Claude model to use (sonnet for speed, opus for depth)
- **memory**: "project" scopes memory to the current project
- **maxTurns**: Maximum interaction turns before the agent must return

## When to Use Agents

| Scenario | Agent |
|----------|-------|
| "Review this code" | code-engineer |
| "Check security" | security-engineer |
| "Write tests" | test-engineer |
| "Find papers about X" | academic-researcher |
| "What ML models exist for X?" | ml-researcher |
| "Research design patterns for X" | ux-researcher |
| "Background on this person" | person-researcher |

## Creating New Agents

1. Create `~/.claude/agents/<name>.md` with frontmatter
2. Define clear instructions and output format
3. Add to SKILLS-INDEX.md
4. The agent is immediately available via the Agent tool

## Tips

- Give agents **specific, bounded tasks** — not vague requests
- Agents work best for **gathering** — keep synthesis in main context
- Multiple agents can run **in parallel** for independent tasks
- Agent results are **not visible to the user** — summarize for them
