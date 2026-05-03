# Customisation

How to make Ogmios yours.

## Identity

The `bootstrap.ts` script sets the basics during install:

- `PRINCIPAL_NAME` — your name
- `DA_NAME` — AI assistant name (default: Ogmios)
- `PRIMARY_LANGUAGE` — en/sv/de/fr/...
- `VAULT_PATH` — Obsidian vault location (or empty)
- `DA_VOICE_ID` — ElevenLabs voice (or empty)

Re-run with `--reset` to change:

```bash
cd /path/to/ogmios
bun bootstrap.ts --reset
```

## Voice / writing style

Edit `~/.claude/memory/USER/VOICE.md`. This is the most impactful customisation. The AI uses it to match your tone.

Key sections to fill:

- **Hard rules** (never use em-dashes, never use "in summary", etc.)
- **Multiple registers** (chronicle, academic, social-media, speeches)
- **Things to avoid** (AI patterns specific to you)
- **Style markers** (sentence length, paragraph rhythm, first-person use)

The chronicle skill, voice-editor skill, and email-register skill all read from VOICE.md.

## Tech stack

Edit `~/.claude/memory/USER/STACK.md`. The engineering, architecture, devops, and createcli skills read from here.

## Interaction style

Edit `~/.claude/memory/USER/INTERACTION.md`. Document:

- How you think (systemic? dialectical? analytical?)
- What works (dialogue, no shortcuts, etc.)
- What irritates (sycophancy, generic answers, repeated mistakes)
- Tone per situation

## Goals and projects

Edit `~/.claude/memory/USER/TELOS/*.md`. The TELOS-DIGEST.md is auto-generated; the source files are:

- `NARRATIVES.md` — identity, life context
- `GOALS.md` — current priorities
- `PROJECTS.md` — active projects
- `CHALLENGES.md` — what you're working against

## Vault conventions (Obsidian)

If you use Obsidian, configure `~/.claude/memory/SYSTEM/OBSIDIAN.md`:

```yaml
VAULT_PATH: ~/Obsidian/MyVault
TEMPLATE_FOLDER: Templates/
MOCS:
  - "010 Concepts MOC"
  - "020 Topics MOC"
  - "030 Notes MOC"
  ...
STATUS_TAGS:
  - status-new
  - status-active
  - status-done
  - status-draft
```

The `obsidian-note`, `obsidian-vault`, `atomize-zettel`, `archive-to-vault` skills all read from here.

## Adding skills

Two paths:

### A. Quick edit
Copy an existing skill as a starting point:

```bash
cp -r ~/.claude/skills/chronicle ~/.claude/skills/my-skill
$EDITOR ~/.claude/skills/my-skill/SKILL.md
```

Update the `name`, `description`, body. Add an entry to `~/.claude/skills/SKILLS-INDEX.md` and `~/.claude/semantic-triggers.json`.

### B. Skill factory
Use the `skill-factory` skill to walk through creation:

```
/skill-factory
```

It asks the right questions and generates the structure.

## Adding agents

Same pattern. Copy from `~/.claude/agents/` or create from scratch:

```yaml
---
name: my-researcher
description: |
  Specialist research agent for [domain].
  Triggers: ...
  Role: GATHER → main context ANALYZES.
tools: Read, WebFetch, mcp__exa__web_search_exa
model: sonnet
memory: project
maxTurns: 15
background: true
---

# my-researcher

[Personality, methodology, output format]
```

Add a row to `~/.claude/agents/AGENTS.md`.

## Adding hooks

Hooks are TypeScript files in `~/.claude/hooks/`. They fire on events. The format:

```typescript
#!/usr/bin/env bun

import { readFileSync } from 'fs';

// Read hook input from stdin
const input = JSON.parse(readFileSync(0, 'utf-8'));

// Do something based on input.tool_name, input.tool_input, etc.

// Output decision (allow/block/modify)
console.log(JSON.stringify({
  decision: 'allow',  // or 'block'
  reason: 'optional reason'
}));
```

Register in `~/.claude/settings.json` under the appropriate event.

## Adding rules

`~/.claude/rules/` holds behavioural rules loaded at session start.

- `behaviour.md` — universal rules (always loaded)
- `steering-rules-system.md` — security + operational
- Path-scoped: create `~/.claude/rules/my-context.md` and reference from `CLAUDE.md`

## Adding MCP servers

Edit `~/.claude/.mcp.json` (or use `claude mcp add`). The system supports any MCP server. Common ones:

- `context7` — library docs
- `sequential-thinking` — chain-of-thought helper
- `exa` — AI-powered web search
- `huggingface` — ML model search
- `obsidian` — vault read/write
- `github` — repo operations
- `playwright` — browser automation

## Adding scripts

Drop them in `~/.claude/scripts/`. Make executable. Use the `createcli` skill for the right structure.

## Forking and publishing your own version

If you want to publish your customised Ogmios:

1. Fork the repo
2. Run `./scripts/depersonalize-check.sh ~/.claude/` (configure `depersonalize-config.sh` first)
3. Verify zero personal data
4. Commit and push

The script catches names, emails, voice IDs, employer terms, personal projects.

## Disabling features

### Voice
Set `voiceEnabled: false` in `settings.json`. Remove `DA_VOICE_ID` from `.env`.

### Cross-vendor agents
Comment out in `agents/AGENTS.md`. Remove API keys from `.env`. They become inert.

### Specific skills
Move out of `~/.claude/skills/`. Remove from `SKILLS-INDEX.md` and `semantic-triggers.json`.

### Specific hooks
Comment out the entry in `~/.claude/settings.json` `hooks:` section.

## Resetting to defaults

```bash
cd /path/to/ogmios
./install.sh   # backs up your current state, reinstalls
```

Your `memory/USER/*` is preserved.

## Troubleshooting customisations

### A skill won't auto-discover
Check `semantic-triggers.json` has an entry. Check the skill's `description` field has [WHEN] triggers. Test with the exact phrase.

### A hook is failing
Check the logs: `~/.claude/logs/{hook-name}.log` if it logs. Check `bun install` was run. Run the hook manually with stdin: `echo '{}' | bun ~/.claude/hooks/HOOK.ts`.

### Voice doesn't speak
Check `DA_VOICE_ID` and `ELEVENLABS_API_KEY` in `.env`. Check voice server: `~/.claude/scripts/voice-watchdog.sh status`. Try `~/.claude/scripts/say "test"` directly.

### Memory not loading
Check `CLAUDE.md` has the `@memory/USER/...` includes. Check the files exist (not still `.template`).
