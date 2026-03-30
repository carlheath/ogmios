# System Architecture

## Component Overview

| Component | Count | Location |
|-----------|-------|----------|
| Skills | 25+ | `~/.claude/skills/` |
| Agents | 7 | `~/.claude/agents/` |
| Hooks | 20+ | `~/.claude/hooks/` |
| Rules | 4 | `~/.claude/rules/` |
| Memory tiers | 3 | `~/.claude/memory/` |

## Execution Modes

| Mode | Trigger | Behavior |
|------|---------|----------|
| MINIMAL | Greetings, ack | Direct response + voice marker |
| NATIVE | Single-step, <2min | Work directly + voice marker |
| ALGORITHM | Multi-step, complex | 7-phase protocol with PRD |

## Loading Chain

```
SessionStart
  → load-core-context.ts (SKILL.md → system-reminder)
  → load-learnings.ts (patterns → system-reminder)
  → initialize-pai-session.ts (banner, voice greeting)
  → load-mcp-registry.ts (tool registry → system-reminder)

UserPromptSubmit
  → prompt-processor.ts (mode hints, complexity scoring)
  → pipe-handler.ts (pipe operator support)
  → semantic-router.ts (intent → skill suggestion)
  → signal-capture.ts (feedback extraction, async)

Stop
  → stop-hook.ts (cleanup, voice notification)

SessionEnd
  → capture-session-summary.ts (async)
  → extract-learnings.ts (signal extraction)
  → promote-learnings.ts (pattern promotion)
```

## Progressive Disclosure (3-Tier)

| Tier | Size | Content | Trigger |
|------|------|---------|---------|
| Hot | <5KB | Identity, active patterns | SessionStart |
| Warm | <20KB | User prefs, writing style | CLAUDE.md @imports |
| Cold | Unlimited | Full TELOS, archived | On-demand read |
