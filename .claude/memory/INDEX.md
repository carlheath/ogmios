# Memory Index

The memory system is organised into four tiers:

## USER/

Personal data: voice, stack, interaction style, TELOS (telos = purpose, goals, narratives, projects, etc.).

These files are loaded into every session via `~/.claude/CLAUDE.md` `@memory/USER/...` includes.

Configure templates in `USER/*.md.template` files, then rename to remove `.template` after filling in.

## SYSTEM/

Technical patterns, architecture, conventions. Not user-personal. Examples:
- `ARCHITECTURE.md` — current system architecture
- `PATTERNS.md` — workflow patterns and anti-patterns
- `SKILLS-AGENTS-MCP.md` — decision tree for skill/agent/MCP selection
- `OBSIDIAN.md` — vault conventions (if you use Obsidian)

## WORK/

Active work files. PRDs from the Algorithm protocol live here. One subdirectory per task slug.

## learnings/

Auto-extracted patterns from sessions. Promoted to SYSTEM/PATTERNS.md after validation.

## KNOWLEDGE/ (optional)

Structured entity store: people, organisations, places, events, concepts, sources, research.

Used by skills like `extract-entities`, `archive-to-vault`, and `person-osint`.
