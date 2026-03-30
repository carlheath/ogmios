# Customization Guide

## Quick Reference

| What | Where |
|------|-------|
| AI personality | `skills/CORE/SKILL.md` |
| Settings & hooks | `settings.json` |
| User preferences | `memory/USER/*.md` |
| AI identity | `memory/SYSTEM/IDENTITY.md` |
| Skill triggers | `semantic-triggers.json` |
| Writing style | `memory/USER/VOICE.md` |
| Interaction style | `memory/USER/INTERACTION.md` |
| Tech stack | `memory/USER/STACK.md` |

## Customization Depth

### Level 1: Identity Only (5 minutes)

Replace `<PLACEHOLDERS>` in:
- `skills/CORE/SKILL.md` — AI name, your name, personality
- `settings.json` — AI name in `DA` env variable
- `memory/SYSTEM/IDENTITY.md` — AI details

### Level 2: Preferences (30 minutes)

Populate your memory files:
- `memory/USER/STACK.md` — Your tools and tech
- `memory/USER/INTERACTION.md` — How you work
- `memory/USER/VOICE.md` — Your writing style

### Level 3: Goals & Context (1 hour)

Build out your TELOS directory:
- `memory/USER/TELOS/GOALS.md`
- `memory/USER/TELOS/PROJECTS.md`
- `memory/USER/TELOS/NARRATIVES.md`

### Level 4: Custom Skills (ongoing)

Create skills for your specific domain:
1. Use `/skill-factory` to generate a skill template
2. Add triggers to `semantic-triggers.json`
3. Test with real prompts

### Level 5: Custom Agents (ongoing)

Create agents for your research patterns:
1. Create `agents/<name>.md` with frontmatter
2. Define instructions and output format
3. Add to SKILLS-INDEX.md

## Adding a New Language

1. Add trigger phrases in your language to `semantic-triggers.json`
2. Update language matching rules in `skills/CORE/SKILL.md`
3. Optionally translate documentation

## MCP Server Integration

Create `~/.claude/.mcp.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "your-token"
      }
    }
  }
}
```

## Voice Configuration

1. Get an [ElevenLabs](https://elevenlabs.io) API key
2. Set up a voice server (HTTP POST endpoint on port 8888)
3. Configure in settings.json:

```json
{
  "env": {
    "DA_VOICE_ID": "your-voice-id",
    "VOICE_SERVER_URL": "http://localhost:8888"
  }
}
```

The voice server should accept:
```json
POST /notify
{
  "message": "Text to speak",
  "voice_id": "eleven-labs-voice-id",
  "voice_enabled": true
}
```
