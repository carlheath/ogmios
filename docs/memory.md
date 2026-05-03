# Memory

Ogmios uses a four-tier memory system in `~/.claude/memory/`.

## The tiers

### USER/

Personal data. Loaded into every session via `~/.claude/CLAUDE.md` `@memory/USER/...` includes.

```
USER/
├── VOICE.md           # Writing style profile
├── STACK.md           # Tech preferences
├── INTERACTION.md     # How you want the AI to behave
├── TELOS-DIGEST.md    # Auto-generated digest
└── TELOS/
    ├── NARRATIVES.md  # Who you are
    ├── GOALS.md       # Top priorities
    ├── PROJECTS.md    # Active projects
    └── CHALLENGES.md  # What you're working against
```

This data is yours. It never leaves your machine in normal operation. It's gitignored by default.

### SYSTEM/

Technical patterns, architecture, conventions. Not user-personal.

```
SYSTEM/
├── ARCHITECTURE.md       # Current system architecture
├── PATTERNS.md           # Workflow patterns + anti-patterns
├── SKILLS-AGENTS-MCP.md  # Decision tree
└── OBSIDIAN.md.example   # Vault conventions (rename to .md if you use Obsidian)
```

This data is shareable. It documents how the system works, not who you are.

### WORK/

Active work. Each task gets a slug-named subdirectory:

```
WORK/
├── 20260503-143000_dissertation-chapter/
│   ├── PRD.md
│   └── notes.md
└── 20260502-091500_op-ed-on-X/
    └── PRD.md
```

PRDs from the Algorithm protocol live here. After a task is complete, archive to `_archived/` or delete.

### learnings/

Auto-extracted patterns from sessions. Extracted by `extract-learnings.ts` hook at SessionEnd, promoted to `SYSTEM/PATTERNS.md` after recurring across sessions.

```
learnings/
├── auto-extracted.md       # Recent extractions
├── usage.json              # Counts per learning
├── reflections/
│   └── algorithm-reflections.jsonl  # Per-Algorithm-session
└── ratings.jsonl           # User satisfaction signals
```

### KNOWLEDGE/ (optional)

Structured entity store. Used by `extract-entities`, `archive-to-vault`, `person-osint`.

```
KNOWLEDGE/
├── People/
├── Organizations/
├── Places/
├── Events/
├── Concepts/
├── Sources/
└── Research/
```

Each entity is a markdown file with frontmatter (type, slug, canonical_name, vault_link).

## Loading model

Three loading strategies:

| Tier | Loaded | When |
|------|--------|------|
| **Hot** | `CLAUDE.md` + USER/ via @ includes | Every session, automatic |
| **Warm** | SYSTEM/ARCHITECTURE.md + SKILLS-AGENTS-MCP.md | Referenced from CLAUDE.md |
| **Cold** | WORK/, learnings/, KNOWLEDGE/ | On demand when relevant |

This keeps the context window manageable. You can have 10,000 notes in KNOWLEDGE/ without paying token cost on every session.

## Memory promotion

Project auto-memory accumulates per-project context in `~/.claude/projects/{slug}/memory/`. Use the `promote-memory` skill weekly to:

1. Review project entries
2. Promote stable + general entries to global memory
3. Keep ephemeral entries where they belong
4. Delete superseded entries

This is the dual-memory bridge: project = inbox, global = curated.

## Compaction preservation

When context compacts, the assistant preserves:

- Current task description and progress
- All files modified during the session
- Key decisions with rationale
- Active error / debugging state
- User preferences expressed
- Agent results not yet synthesised

Plus: the most recent PRD in `WORK/{slug}/` is your canonical state. Read it after compaction to recover.

## .env file

`~/.claude/.env` holds API keys and secrets. NEVER committed.

```
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
GEMINI_API_KEY=...
ELEVENLABS_API_KEY=...
DA_VOICE_ID=...
```

The bootstrap script creates this. The installer's gitignore excludes it.

## Anti-patterns

- Putting personal data in SYSTEM/ (will leak if you publish)
- Inventing your own memory tiers (just use the four)
- Promoting unstable memory (gets superseded fast — wait until it's been valid for 30 days)
- Hard-deleting WORK/ entries (move to `_archived/` instead)
- Not customising USER/* templates (the system works but blandly)
