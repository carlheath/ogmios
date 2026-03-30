# Memory System

The memory system provides persistent context across sessions through a tiered loading architecture.

## Architecture

```
memory/
├── USER/           # About the human (you)
│   ├── TELOS/      # Purpose, goals, projects, beliefs
│   ├── VOICE.md    # Writing style
│   ├── INTERACTION.md  # Interaction preferences
│   ├── STACK.md    # Tech preferences
│   └── DOMAINS.md  # Expertise areas
├── SYSTEM/         # About the AI
│   ├── IDENTITY.md # Who the AI is
│   ├── ARCHITECTURE.md # System design
│   ├── PATTERNS.md # Validated operational patterns
│   ├── ENGAGEMENT.md  # Proactive behavior rules
│   └── LANGUAGES.md   # Language rules
├── WORK/           # Active task PRDs
│   └── _archived/  # Completed tasks
└── learnings/      # Pattern extraction pipeline
```

## Loading Tiers

### Hot (loaded every session)
- `SYSTEM/IDENTITY.md` — Loaded by `load-core-context.ts` hook at SessionStart
- Always in context, always available

### Warm (loaded via CLAUDE.md)
- `USER/VOICE.md`, `USER/STACK.md`, `USER/INTERACTION.md`
- Imported via `@memory/USER/VOICE.md` syntax in CLAUDE.md
- Available in every session but not as immediate as Hot

### Cold (on-demand)
- Full TELOS files, `SYSTEM/PATTERNS.md`, archived content
- AI reads these when deeper context is needed
- Not loaded by default to save context window

## USER/ Directory

### TELOS/ — Purpose & Direction

Ten files that capture who you are:

| File | Content |
|------|---------|
| GOALS.md | Current priorities and targets |
| PROJECTS.md | Active projects and status |
| NARRATIVES.md | Life context, career phases |
| CHALLENGES.md | Current constraints |
| BELIEFS.md | Core values |
| LEARNED.md | Accumulated wisdom |
| IDEAS.md | Ideas to explore |
| MODELS.md | Mental frameworks |
| STRATEGIES.md | Active approaches |
| MISSION.md | Your mission |

### Other USER/ files

- **VOICE.md** — Your writing style across registers
- **INTERACTION.md** — How you want the AI to behave
- **STACK.md** — Your technical environment
- **DOMAINS.md** — Your areas of expertise

## SYSTEM/ Directory

- **IDENTITY.md** — AI name, principles, response format
- **ARCHITECTURE.md** — System component overview
- **PATTERNS.md** — Validated operational patterns (promoted from learnings)
- **ENGAGEMENT.md** — Proactive behavior rules
- **LANGUAGES.md** — Language matching rules

## WORK/ — Task Tracking

Algorithm-mode tasks create PRD files here. Lifecycle:

1. OBSERVE phase creates directory + PRD
2. Each phase updates the PRD
3. VERIFY confirms all criteria
4. LEARN marks complete
5. After 14 days → archived to `_archived/`

## Learnings Pipeline

Automated pattern extraction and promotion:

```
Session feedback → signals.jsonl
                → auto-extracted.md (patterns)
                → learning-usage.json (tracking)
                → SYSTEM/PATTERNS.md (promoted at 2+ uses)
```

## Memory Routing

When the AI learns something new, it routes to the right file:

| Type | Destination |
|------|-------------|
| Your goals | USER/TELOS/GOALS.md |
| Your projects | USER/TELOS/PROJECTS.md |
| System insight | SYSTEM/PATTERNS.md |
| Engagement rule | SYSTEM/ENGAGEMENT.md |
