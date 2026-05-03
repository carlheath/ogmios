# Ogmios Architecture

## Layers

1. **Identity** — `CLAUDE.md` + `memory/USER/*` + `system/Algorithm.md` + `system/Capabilities.md`
2. **Skills** — `skills/{name}/SKILL.md` (auto-discovered or `disable-model-invocation: true` for on-demand)
3. **Agents** — `agents/{name}.md` (research workers, sub-context spawned via Task tool)
4. **Hooks** — `hooks/*.ts` (event-driven enforcement and capture)
5. **Scripts** — `scripts/*` (utility CLIs)
6. **Memory** — `memory/{USER,SYSTEM,WORK,learnings,KNOWLEDGE}`

## Activation flow

```
SessionStart → load-learnings → initialize-pai-session → load-mcp-registry
    ↓
UserPromptSubmit → prompt-processor (mode + tier) → semantic-router (skill discovery)
                                                  → DelegationGuard (specialist nudges)
    ↓
Tool calls (Read/Write/Edit/Bash/Skill/Task) → PreToolUse hooks → tool execution → PostToolUse hooks
    ↓
SessionEnd → capture-session-summary → extract-learnings → promote-learnings
```

## Key invariants

- Skills are loaded lazily (on auto-discovery match or explicit `/skill` invocation)
- Agents run in their own context, return synthesis only
- Voice is optional (configure `DA_VOICE_ID` to enable)
- USER/ data never leaves the local machine in normal operation
- SYSTEM/ data is technical patterns, shareable

## Version

v3.0 (initial public release)
