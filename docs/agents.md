# Agents

Agents are subcontexts spawned via the Task tool. They have their own conversation, their own tool whitelist, and return synthesis to the main context.

## Why agents

Three reasons:

1. **Context discipline.** Don't pollute main context with 50 raw web pages. The agent gathers; you receive a brief.
2. **Specialisation.** Different agents have different tool whitelists, different skills, different temperaments.
3. **Parallelism.** Multiple agents can run on independent subtasks simultaneously.

## The 16 agents

### Research and processing

- `academic-researcher` — dissertation, paper, literature work
- `chronicle-researcher` — chronicle / opinion-piece research
- `intelligence-researcher` — geopolitics, security, foreign affairs
- `person-researcher` — person profiles (writes directly to file)
- `meeting-processor` — meeting notes → actions
- `project-processor` — project status reports
- `source-processor` — Readwise/Zotero → atomic notes
- `social-researcher` — Bluesky / social-media monitoring
- `ml-researcher` — HuggingFace, ML/AI tracking
- `ux-researcher` — UX, design patterns, accessibility

### Explicit-only engineering

These agents NEVER auto-discover. Invoke by `@agent-name` or direct naming.

- `code-engineer` (Claude Haiku) — code review
- `security-engineer` — security audit
- `test-engineer` — test coverage

### Cross-vendor

These shell out to non-Claude vendors via helper scripts in `~/.claude/scripts/`.

- `gemini-researcher` (Gemini Pro 2.5) — long-context (2M tokens)
- `cato-auditor` (Gemini + GPT-5 parallel) — adversarial review
- `forge-coder` (GPT-5 direct API) — production code
- `image-creator` (Gemini Nano Banana Pro / GPT-Image-1) — images

## When to use which

### Auto-discovered specialist
Default. The DelegationGuard hook nudges you toward a specialist when triggers match. Use it.

### `general-purpose`
Only when no specialist fits. The hook will warn if a specialist would have matched.

### Explicit-only engineering
For code review, security audit, test coverage. Don't auto-trigger because they have specific expectations about what's being reviewed.

### Cross-vendor
- **gemini-researcher** when you have a 100+ page document and need it summarised. Claude alone would hit context.
- **cato-auditor** at Advanced+ tier for high-stakes deliverables. Cross-vendor blind-spot detection.
- **forge-coder** for production code where two cognitive lineages > one.
- **image-creator** for visual artefacts.

## Agent format

Every agent is `~/.claude/agents/{name}.md` with:

```yaml
---
name: agent-name
description: |
  Description of role and triggers.

  Triggers: trigger1, trigger2, "trigger phrase".

  Role: GATHER information → Main context ANALYZES.
tools: Read, Write, Grep, mcp__exa__web_search_exa
model: sonnet
memory: project
maxTurns: 15
background: true
---

# agent-name

[Body with personality, methodology, output format]
```

## Tool whitelisting

The `tools:` field defines what the agent can call. By restricting tools you:

1. Save context (the agent doesn't load every tool)
2. Constrain behaviour (it can't go off-script)
3. Make permissions explicit

If you give an agent every tool, you've made `general-purpose` more expensive.

## Skill recommendations

Each agent recommends skills the main context should consider:

```markdown
### Skills to recommend to the main context

| Skill | When |
|-------|------|
| `chronicle` | If the research feeds a chronicle |
| `policy-brief` | If the research feeds a memo |
```

## Cross-vendor security policy

The `cato-auditor`, `forge-coder`, `gemini-researcher`, and `image-creator` send content to non-Anthropic vendors. By default:

**MUST NOT be used for:**
- Sensitive operational material
- Material under NDA
- Personal data beyond public OSINT

If you need stricter isolation, edit `agents/AGENTS.md` to disable specific cross-vendor agents.

## Adding your own

Create `~/.claude/agents/{name}.md` with the format above. Add a row to `agents/AGENTS.md`. Update `semantic-triggers.json` if you want auto-discovery.

## Anti-patterns

- Agent without skill whitelist (lazy, defeats specialisation)
- Agent with `general-purpose` triggers (overlaps with everything)
- Agent that does `MUST BE USED` proactively for code review (causes false-positive delegation)
- Agent that returns 5000 words to main context (defeats the context-discipline purpose)
- Agent with hardcoded user-specific terms (not portable)
