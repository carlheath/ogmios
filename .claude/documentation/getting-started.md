# Getting Started

## Prerequisites

- **Claude Code** — [Install from Anthropic](https://docs.anthropic.com/en/docs/claude-code)
- **Bun** — [Install from bun.sh](https://bun.sh) (required for TypeScript hooks)
- **macOS or Linux** (Windows may work but is untested)

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/carlheath/ogmios.git
cd ogmios

# 2. Copy to your home directory
cp -r .claude/ ~/.claude/

# 3. Install hook dependencies
cd ~/.claude/hooks
bun install

# 4. Return to your project
cd ~/your-project
```

## First Configuration

### Step 1: Set your AI identity

Edit `~/.claude/skills/CORE/SKILL.md` and replace all `<PLACEHOLDERS>`:

- `<YOUR_AI_NAME>` — What you want to call your AI (e.g., "Atlas", "Nova")
- `<YOUR_NAME>` — Your name
- `<PERSONALITY_DESCRIPTION>` — Personality traits
- `<YOUR_PRIMARY_LANGUAGES>` — E.g., "TypeScript (bun), Python (uv)"

### Step 2: Configure settings

Edit `~/.claude/settings.json`:

- `<YOUR_AI_NAME>` in the `DA` env variable
- `<YOUR_ELEVENLABS_VOICE_ID>` if using voice (optional, remove if not)
- Review permission settings

### Step 3: Set up your memory

Populate these files with your preferences:

- `~/.claude/memory/USER/STACK.md` — Your tech stack
- `~/.claude/memory/USER/INTERACTION.md` — How you want the AI to work
- `~/.claude/memory/USER/VOICE.md` — Your writing style
- `~/.claude/memory/SYSTEM/IDENTITY.md` — AI identity details

### Step 4: Start Claude Code

```bash
claude
```

You should see the session initialization banner and context loading.

## Verification

After starting, check that:

1. The AI declares its execution mode (MINIMAL/NATIVE/ALGORITHM)
2. Responses end with completion markers (🎯 COMPLETED)
3. Skill routing activates when you use trigger words

## Optional: Voice System

If you want voice notifications:

1. Get an [ElevenLabs](https://elevenlabs.io) API key
2. Set up a local voice server on port 8888
3. Add your voice ID to settings.json
4. Set `VOICE_SERVER_URL` in settings.json

## Optional: MCP Servers

Create `~/.claude/.mcp.json` with your MCP server configurations.
See [mcp-integration.md](mcp-integration.md) for examples.

## Troubleshooting

**Hooks not running?**
- Check `bun --version` (needs Bun installed)
- Verify `~/.claude/hooks/node_modules/` exists (run `bun install`)
- Check `~/.claude/settings.json` hook paths

**No skill activation?**
- Verify `~/.claude/semantic-triggers.json` exists
- Check that `semantic-router.ts` hook is in settings.json

**Context not loading?**
- Verify `~/.claude/skills/CORE/SKILL.md` exists
- Check `load-core-context.ts` hook is configured in SessionStart
