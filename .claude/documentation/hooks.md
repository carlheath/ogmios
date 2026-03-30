# Hooks System

Hooks are TypeScript scripts that run automatically at key points in the Claude Code session lifecycle.

## Hook Events

| Event | When | Purpose |
|-------|------|---------|
| SessionStart | Session begins | Load context, identity, learnings |
| UserPromptSubmit | User sends message | Process prompt, route skills, capture signals |
| PreToolUse | Before tool execution | Security validation, smart interception |
| PostToolUse | After tool execution | Event capture, analytics |
| Stop | AI finishes response | Cleanup, voice notification |
| SubagentStop | Subagent finishes | Subagent-specific cleanup |
| SessionEnd | Session closes | Summary, learning extraction, promotion |
| PreCompact | Before context compression | Preserve critical state |
| PostCompact | After context compression | Validate preserved state |
| StopFailure | Stop hook fails | Error logging |

## Hook Files

### SessionStart

| Hook | Purpose |
|------|---------|
| load-core-context.ts | Loads CORE/SKILL.md into system-reminder |
| load-learnings.ts | Loads relevant validated patterns |
| initialize-pai-session.ts | Shows banner, voice greeting |
| load-mcp-registry.ts | Generates MCP tool registry |

### UserPromptSubmit

| Hook | Purpose |
|------|---------|
| prompt-processor.ts | Complexity scoring, mode hints |
| pipe-handler.ts | Pipe operator support (skill1 | skill2) |
| semantic-router.ts | Intent detection → skill suggestion |
| signal-capture.ts | Captures feedback signals (async) |
| update-tab-titles.ts | Updates terminal tab title (async) |

### PreToolUse

| Hook | Purpose |
|------|---------|
| security-validator.ts | Blocks dangerous Bash commands |
| smart-read-interceptor.ts | Optimizes large file reads |

### Stop / SessionEnd

| Hook | Purpose |
|------|---------|
| stop-hook.ts | Cleanup, voice notification |
| subagent-stop-hook.ts | Subagent cleanup |
| capture-session-summary.ts | Session summary (async) |
| extract-learnings.ts | Extract patterns from transcript |
| promote-learnings.ts | Promote validated patterns (2+ uses) |

### Compact

| Hook | Purpose |
|------|---------|
| context-compression-hook.ts | Preserve state before compression |
| post-compact-validator.ts | Validate state after compression |

## Shared Utilities

Located in `hooks/utils/`:

| Utility | Purpose |
|---------|---------|
| stdin-reader.ts | Read stdin with timeout |
| voice-notify.ts | Send voice notifications |
| tab-title.ts | Terminal tab title management |
| completion-extractor.ts | Extract completion markers |
| transcript-parser.ts | Parse session transcripts |
| intelligent-response.ts | Smart response formatting |

## Writing New Hooks

```typescript
#!/usr/bin/env bun

import { readStdinWithTimeout } from './utils/stdin-reader.ts';

const input = await readStdinWithTimeout(500);
const data = JSON.parse(input);

// Your hook logic here

// Output to stdout (shown in system-reminder)
console.log("Hook output here");

// Log to stderr (not shown to AI)
console.error("Debug info here");

process.exit(0);
```

### Rules

- Always handle stdin timeout (500ms default)
- Log debug info to stderr, output to stdout
- Exit cleanly (process.exit(0)) even on error
- Use shared utils from `hooks/utils/`
- Async hooks won't block the response
