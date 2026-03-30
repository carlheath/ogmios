# Memory System Index

**Updated:** <DATE>

## Structure

```
memory/
├── USER/             # About the human
│   ├── TELOS/        # Purpose & direction
│   │   ├── GOALS.md, PROJECTS.md, NARRATIVES.md
│   │   ├── CHALLENGES.md, BELIEFS.md, LEARNED.md
│   │   ├── IDEAS.md, MODELS.md, STRATEGIES.md, MISSION.md
│   ├── VOICE.md      # Writing style preferences
│   ├── INTERACTION.md # Interaction preferences
│   ├── STACK.md      # Tech preferences
│   └── DOMAINS.md    # Expertise areas
├── SYSTEM/           # About the AI
│   ├── IDENTITY.md   # Who the AI is
│   ├── ARCHITECTURE.md # System design
│   ├── PATTERNS.md   # Operational patterns (promoted learnings)
│   ├── ENGAGEMENT.md # Proactive engagement rules
│   └── LANGUAGES.md  # Language rules
├── WORK/             # Active task PRDs
│   └── _archived/    # Completed projects >14 days
└── learnings/        # Pattern extraction pipeline
    ├── signals.jsonl
    ├── auto-extracted.md
    └── learning-usage.json
```

## Loading Tiers

| Tier | Files | Loaded by |
|------|-------|-----------|
| Hot | SYSTEM/IDENTITY.md | SessionStart hook |
| Warm | USER/VOICE.md, STACK.md, INTERACTION.md | CLAUDE.md @imports |
| Cold | SYSTEM/PATTERNS.md, full TELOS files | On-demand read |

## Routing

| New knowledge | Destination |
|--------------|-------------|
| User's goals, projects | `USER/TELOS/GOALS.md` or `PROJECTS.md` |
| User's ideas | `USER/TELOS/IDEAS.md` |
| User's mental models | `USER/TELOS/MODELS.md` |
| User's strategies | `USER/TELOS/STRATEGIES.md` |
| User's life context | `USER/TELOS/NARRATIVES.md` |
| User's beliefs | `USER/TELOS/BELIEFS.md` |
| User's challenges | `USER/TELOS/CHALLENGES.md` |
| Accumulated wisdom | `USER/TELOS/LEARNED.md` |
| System patterns | `SYSTEM/PATTERNS.md` |
| Engagement rules | `SYSTEM/ENGAGEMENT.md` |

## Learnings Pipeline

```
signals.jsonl (raw user feedback captured during sessions)
  ↓
auto-extracted.md (pattern extractions from transcripts)
  ↓
learning-usage.json (tracks usage count per learning)
  ↓ promote-learnings.ts (2+ uses)
SYSTEM/PATTERNS.md (validated, manually curated)
```

## WORK/ Lifecycle

Active PRDs in `WORK/`. Completed >14 days archived to `WORK/_archived/`.
Summary log: `WORK/completed-log.jsonl`.

## Principle

**Single source of truth.** No data lives in two places. USER/ is about the human. SYSTEM/ is about the AI.
