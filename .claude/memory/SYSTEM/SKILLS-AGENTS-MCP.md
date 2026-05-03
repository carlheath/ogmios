# Skills, Agents, MCP — decision tree

## When to use a Skill

A skill is methodology + structure for a specific kind of work. Use a skill when:

- The task matches an existing skill's triggers (auto-discovery)
- You need a specific output format that the skill defines
- You want to enforce a method (e.g. ALGORITHM, IMRAD, three-act structure)

## When to use an Agent

An agent runs in its own sub-context with its own tools. Use an agent when:

- Research requires more than ~5 tool calls (web/file searches)
- You want to delegate gathering and keep main context clean
- The work is parallelisable across multiple workers
- You need cross-vendor capability (Gemini, GPT-5)

## When to use an MCP server

MCP (Model Context Protocol) servers provide structured access to external systems. Use MCP when:

- The data is in a structured external system (Zotero, GitHub, Obsidian, LinkedIn, etc.)
- You need typed inputs/outputs rather than scraping/parsing
- Many calls would benefit from a connection-based protocol

## Composition patterns

### Pattern: skill + agent
A skill defines the method; an agent executes the gathering.
Example: `chronicle` skill delegates research to `chronicle-researcher` agent.

### Pattern: agent + MCP
An agent uses MCP tools to access structured data.
Example: `academic-researcher` agent uses `zotero` MCP to read the user's library.

### Pattern: skill + MCP
A skill calls MCP tools directly without an agent.
Example: `obsidian-note` skill uses `obsidian` MCP to create notes.

## Anti-patterns

- **Skill that wraps an agent without value-add.** If the skill's body is "delegate to agent X", just let the user invoke the agent.
- **Agent without skill whitelist.** Define which skills the agent should know about.
- **MCP loaded but never used.** Disable in settings.json to save context tokens.
- **Skill duplicating MCP capability.** If MCP does it, the skill should USE the MCP, not reimplement.
