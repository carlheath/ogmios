---
paths:
  - "**/.claude/hooks/**/*.ts"
  - "**/.claude/skills/**/SKILL.md"
  - "**/.claude/agents/**/*.md"
---

# Hooks, Skills & Agents Rules

- Hooks: TypeScript (Bun), use shared utils from hooks/utils/
- Hooks: Always handle stdin timeout (500ms), never block indefinitely
- Hooks: Log to stderr (console.error), output to stdout (console.log)
- Hooks: Exit cleanly (process.exit(0)) even on error
- Skills: YAML frontmatter with name, description, argument-hint if user-invocable
- Skills: $ARGUMENTS in body for parameterized skills
- Agents: Must have memory: project and maxTurns in frontmatter
- Never break existing @imports or hook paths in settings.json
