# Hooks

Hooks are scripts that run on Claude Code events. Ogmios uses them for enforcement, capture, and routing.

## Event lifecycle

```
SessionStart → load-learnings → initialize-pai-session → load-mcp-registry
    ↓
UserPromptSubmit → prompt-processor (mode + tier classification)
                 → prompt-guard (injection check)
                 → pipe-handler (handle | piped commands)
                 → semantic-router (skill auto-discovery)
                 → signal-capture (entity mining, async)
                 → RatingCapture (feedback signals, async)
                 → update-tab-titles (async)
    ↓
Tool calls → PreToolUse hooks (per tool):
              - Bash → security-validator
              - Read → smart-read-interceptor
              - Skill → SkillGuard (block phantom)
              - Task → DelegationGuard (specialist nudge)
              - * → capture-all-events (async)
            (tool runs)
            PostToolUse hooks:
              - Skill|Task → CapabilityAudit (Algorithm verification)
              - WebFetch|WebSearch → content-scanner (injection check on results)
              - * → capture-all-events
    ↓
Stop → stop-hook (voice notification on completion)
SubagentStop → subagent-stop-hook
PreCompact → context-compression-hook
PostCompact → post-compact-validator
SessionEnd → capture-session-summary → extract-learnings → promote-learnings
```

## The hooks

### Enforcement hooks

- **`security-validator.ts`** — blocks dangerous Bash patterns (`rm -rf /`, fork bombs, etc.)
- **`SkillGuard.hook.ts`** — blocks phantom skill invocations (skill name not in registry)
- **`DelegationGuard.hook.ts`** — nudges from `general-purpose` to specialists when triggers match
- **`prompt-guard.hook.ts`** — flags obvious prompt-injection patterns
- **`content-scanner.hook.ts`** — scans WebFetch/WebSearch results for injection patterns

### Capture hooks

- **`capture-all-events.ts`** — universal event logger
- **`signal-capture.ts`** — entity mining from prompts
- **`RatingCapture.hook.ts`** — captures 1-10 satisfaction ratings
- **`capture-session-summary.ts`** — final summary at SessionEnd

### Algorithm hooks

- **`CapabilityAudit.hook.ts`** — emits `capability.invoked` events for Algorithm VERIFY phase
- **`prompt-processor.ts`** — classifies prompt mode (MINIMAL / NATIVE / ALGORITHM) and effort tier
- **`semantic-router.ts`** — matches prompt against skill triggers

### Lifecycle hooks

- **`load-learnings.ts`** — load promoted patterns at SessionStart
- **`load-mcp-registry.ts`** — populate ToolSearch deferred-tool registry
- **`initialize-pai-session.ts`** — banner, voice greeting, session ID
- **`stop-hook.ts`** — end-of-turn voice notification
- **`subagent-stop-hook.ts`** — when a subagent completes

### Compaction hooks

- **`context-compression-hook.ts`** — pre-compact preservation
- **`post-compact-validator.ts`** — verify state survived compaction

### Pattern extraction

- **`extract-learnings.ts`** — extract patterns from session transcript at SessionEnd
- **`promote-learnings.ts`** — promote validated patterns to PATTERNS.md

### Other

- **`pipe-handler.ts`** — handle `| /skill` invocations
- **`smart-read-interceptor.ts`** — optimisations for Read tool
- **`update-tab-titles.ts`** — terminal tab title updates
- **`stop-failure-logger.ts`** — log when Stop hook itself fails
- **`voice-mappings.ts`** — voice configuration mapping

## Hook format

A hook is a TypeScript file (executed via bun) or a bash script. It reads JSON from stdin, optionally writes to stdout, and exits with status 0 or 1.

```typescript
#!/usr/bin/env bun

import { readFileSync } from 'fs';

interface HookInput {
  hook_event_name: string;
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  // ... other fields
}

const input: HookInput = JSON.parse(readFileSync(0, 'utf-8'));

// Decision logic
if (someCondition) {
  console.log(JSON.stringify({
    decision: 'block',
    reason: 'Why blocked'
  }));
  process.exit(2);  // exit 2 to block
}

// Otherwise allow
process.exit(0);
```

## Registering a hook

Add to `~/.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "${PAI_DIR}/hooks/my-hook.ts"
          }
        ]
      }
    ]
  }
}
```

## Async vs sync

Hooks marked `"async": true` run in the background and don't block the tool call. Use for logging, capture, observability — anything where the result doesn't need to influence behaviour.

Sync hooks (default) block until they complete. Use for enforcement.

## Adding your own hook

```bash
# Create the hook
$EDITOR ~/.claude/hooks/my-validator.ts
chmod +x ~/.claude/hooks/my-validator.ts

# Register in settings.json
$EDITOR ~/.claude/settings.json
```

## Debugging

Most hooks log to `~/.claude/logs/` (when relevant). Run a hook manually with stdin:

```bash
echo '{"hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"ls"}}' | bun ~/.claude/hooks/my-hook.ts
```

## Anti-patterns

- Slow hooks blocking every tool call (use async)
- Hooks with hardcoded paths (use `${PAI_DIR}` and `${HOME}`)
- Hooks that fail silently (always log errors)
- Hooks that depend on external services without timeout (will hang the session)
