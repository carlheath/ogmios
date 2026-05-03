# Getting Started

Welcome to Ogmios. This guide gets you from clone to first session.

## Prerequisites

- macOS or Linux (Windows not supported; WSL might work but isn't tested)
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) — install per Anthropic's docs
- [Bun](https://bun.sh) — the installer offers to install if missing
- git
- A text editor (vim, VS Code, whatever)

Optional:
- [Obsidian](https://obsidian.md) — for the vault-integration skills
- API keys: Anthropic (already required by Claude Code), plus optionally OpenAI, Gemini, ElevenLabs

## Install

```bash
git clone https://github.com/carlheath/ogmios.git
cd ogmios
./install.sh
```

The installer will:

1. Check prerequisites
2. Back up any existing `~/.claude/` to `~/.claude.backup-{timestamp}`
3. Copy v3 files (preserving your `memory/USER/` if it exists)
4. Run `bun install` for the hooks
5. Run `bootstrap.ts` for placeholder substitution (asks 5 questions)
6. Verify with health check

## Verify the install

```bash
./install.sh --doctor
```

This runs read-only checks. Should report all green.

## First session

```bash
claude
```

You should see something like:

```
Ogmios READY / 2026-05-03 / chronicle, intelligence-signal, atomize-zettel
NATIVE
```

The first response identifies the AI ("Ogmios READY"), the date, and 2-3 relevant skills based on the prompt context.

## Customise your identity

Open the memory templates and fill them in:

```bash
$EDITOR ~/.claude/memory/USER/VOICE.md
```

This is where you tell the AI about your writing style — what you avoid, how you structure things, what you sound like. It's loaded every session.

```bash
$EDITOR ~/.claude/memory/USER/STACK.md
```

Your tech stack and preferences. The AI uses this when suggesting tools or commands.

```bash
$EDITOR ~/.claude/memory/USER/INTERACTION.md
```

How you want the AI to interact. What works for you, what irritates you, how to challenge you.

```bash
$EDITOR ~/.claude/memory/USER/TELOS/NARRATIVES.md
```

Who you are, what you're working on, what drives you.

The bootstrap script created these from templates. They're empty until you fill them in. The AI works without them but works better with them.

## Customise voice (optional)

If you want voice notifications:

```bash
$EDITOR ~/.claude/.env
# Add:
ELEVENLABS_API_KEY=your-key-here
DA_VOICE_ID=your-voice-id-here
```

Then in `~/.claude/settings.json` set `"voiceEnabled": true`.

If you don't want voice, leave `voiceEnabled` as `false`. The system works fine without it.

## Customise vault (optional)

If you use Obsidian:

```bash
$EDITOR ~/.claude/memory/SYSTEM/OBSIDIAN.md
```

Configure your vault path, your MOCs, your status tags. The Obsidian skills (obsidian-note, obsidian-vault, atomize-zettel, archive-to-vault) read from here.

If you don't use Obsidian, those skills are inert. Other skills work normally.

## Next steps

Read these in order as you need them:

- [The Algorithm](algorithm.md) — when and how the 7-phase protocol fires
- [Skills](skills.md) — what's available, how they're invoked
- [Agents](agents.md) — when to delegate, when to do it inline
- [Memory](memory.md) — the four-tier memory system
- [Customisation](customization.md) — adding your own skills/agents/hooks
- [Obsidian integration](obsidian-integration.md)
- [MCP integration](mcp.md) — connecting to external services
- [Voice](voice.md)

## Troubleshooting

### Hook errors at session start

```bash
cd ~/.claude/hooks && bun install
```

### "Skill not found" errors

```bash
ls ~/.claude/skills/
# Should show 60+ directories
```

If skills are missing, re-run `./install.sh`.

### Voice not working

Check `~/.claude/.env` has `DA_VOICE_ID` and `ELEVENLABS_API_KEY`.
Check `voiceEnabled: true` in `~/.claude/settings.json`.
Check the voice server is running: `~/.claude/scripts/voice-watchdog.sh status`.

### Cross-vendor agent fails

```bash
cat ~/.claude/.env
# Confirm OPENAI_API_KEY or GEMINI_API_KEY is set
```

## Going further

- Look in `~/.claude/skills/SKILLS-INDEX.md` for the skill catalogue
- Look in `~/.claude/agents/AGENTS.md` for the agent registry
- Look in `~/.claude/system/Algorithm.md` for the 7-phase protocol
- Look in `~/.claude/memory/SYSTEM/ARCHITECTURE.md` for the system overview
