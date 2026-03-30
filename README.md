# Ogmios — Personal AI Infrastructure for Claude Code

Transform Claude Code into a specialized AI system with persistent memory, autonomous agents, structured thinking, and event-driven automation.

**v2.0** — March 2026

## What's New in v2

- **The Algorithm**: 7-phase execution protocol with PRD-driven progress tracking
- **Thinking Skills**: First principles, council deliberation, threat modeling, red team, scientific method
- **Semantic Routing**: Intent-based skill activation via keyword/phrase triggers
- **Learnings Pipeline**: Auto-extract patterns from sessions, promote validated insights
- **Rules System**: Governance files for security, code style, and operational steering
- **Richer Hook Pipeline**: 20+ hooks covering the full session lifecycle
- **Context Compression**: Intelligent pre/post-compact hooks to preserve critical state

## Features

- **25+ Domain Skills**: Engineering, research, security, academic writing, data analysis, and more
- **Thinking Framework**: 5 structured reasoning skills (first principles, council, red team, threat model, scientific method)
- **7 Autonomous Agents**: Independent research workers that gather while you synthesize
- **The Algorithm**: 7-phase execution protocol for complex multi-step work
- **Semantic Routing**: Automatic skill activation based on intent detection
- **Memory System**: Tiered persistent context (hot/warm/cold loading)
- **Learnings Pipeline**: Auto-extract and promote operational patterns
- **20+ Automation Hooks**: Event-driven scripts across the full session lifecycle
- **Voice System**: Optional voice notifications via ElevenLabs (configurable)
- **Bilingual**: English and Swedish support (extensible to other languages)

## Quick Start

### Prerequisites

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed
- [Bun](https://bun.sh) runtime for TypeScript hooks
- macOS or Linux

### Installation

```bash
# Clone repository
git clone https://github.com/carlheath/ogmios.git
cd ogmios

# Copy to home directory
cp -r .claude/ ~/.claude/

# Install hook dependencies
cd ~/.claude/hooks && bun install

# Customize your AI identity
# 1. Edit core identity
nano ~/.claude/skills/CORE/SKILL.md

# 2. Edit settings (replace <PLACEHOLDERS>)
nano ~/.claude/settings.json

# 3. Set up your memory
nano ~/.claude/memory/USER/STACK.md
nano ~/.claude/memory/USER/INTERACTION.md

# Start Claude Code
claude
```

## Architecture

```
~/.claude/
├── skills/              # Domain expertise (25+)
│   ├── CORE/            # Identity + Algorithm
│   │   ├── SKILL.md     # Your AI's personality & rules
│   │   └── Algorithm.md # 7-phase execution protocol
│   ├── engineering/     # Code implementation
│   ├── thinking-*/      # 5 structured reasoning skills
│   └── ...
├── agents/              # Autonomous research workers (7)
├── hooks/               # Event-driven automation (20+)
│   └── utils/           # Shared hook utilities
├── rules/               # Governance & steering
├── memory/              # Persistent context
│   ├── USER/            # About the human
│   │   └── TELOS/       # Purpose, goals, projects
│   ├── SYSTEM/          # About the AI
│   ├── WORK/            # Active task PRDs
│   └── learnings/       # Pattern extraction pipeline
├── scripts/             # Maintenance utilities
└── documentation/       # System docs
```

## Core Systems

### The Algorithm (NEW in v2)

A 7-phase execution protocol for complex tasks:

```
OBSERVE → THINK → PLAN → BUILD → EXECUTE → VERIFY → LEARN
```

Each phase produces artifacts in a PRD (Project Requirements Document) that serves as the single source of truth. Criteria are defined as ISC (Ideal State Criteria) — atomic, binary-testable checkpoints.

See [documentation/algorithm.md](.claude/documentation/algorithm.md) for details.

### Skills = Domain Expertise

Skills are specialized personas with deep knowledge. They activate automatically via semantic routing or manually via `/skill-name`.

| Category | Skills |
|----------|--------|
| **Engineering** | engineering, architecture, security, devops, design |
| **Research** | research, academic, data-analysis, gioia-analysis |
| **Thinking** | first-principles, council, red-team, threat-model, scientific-method |
| **Writing** | technical-writing, academic, pm-policy |
| **Meta** | skill-factory, document-factory, situation-analysis |
| **Utilities** | pdf, docx, pptx, xlsx, mermaid, convert-doc, geolocation |

### Agents = Autonomous Workers

Agents run as subprocesses for research-heavy tasks. They gather; you synthesize.

| Agent | Purpose |
|-------|---------|
| code-engineer | Code review and quality analysis |
| security-engineer | OWASP-focused security audit |
| test-engineer | Test coverage and automation |
| academic-researcher | Literature review and source finding |
| ml-researcher | ML model and paper research |
| ux-researcher | Design patterns and accessibility |
| person-researcher | Professional background research |

### Hooks = Session Automation

Event-driven TypeScript scripts that run at key lifecycle points:

| Event | Hooks |
|-------|-------|
| **SessionStart** | Load identity, learnings, MCP registry |
| **UserPromptSubmit** | Prompt processing, semantic routing, signal capture |
| **PreToolUse** | Security validation, smart read interception |
| **Stop** | Cleanup, voice notification |
| **SessionEnd** | Summary capture, learning extraction, pattern promotion |
| **PreCompact** | Context preservation before compression |
| **PostCompact** | Validation after compression |

### Memory = Persistent Context

Three-tier loading system:

| Tier | What | When |
|------|------|------|
| **Hot** | AI identity | Every session (SessionStart hook) |
| **Warm** | User preferences, writing style | Via CLAUDE.md @imports |
| **Cold** | Full context, archived knowledge | On-demand when needed |

### Learnings Pipeline (NEW in v2)

```
signals.jsonl          → Raw feedback captured during sessions
auto-extracted.md      → Patterns extracted from transcripts
learning-usage.json    → Usage tracking per learning
SYSTEM/PATTERNS.md     → Promoted (2+ uses), manually curated
```

### Semantic Routing (NEW in v2)

`semantic-triggers.json` maps keywords and phrases to skills:

```json
{
  "engineering": {
    "taskType": "coding",
    "phrases": ["implement this", "write code for", "build a"],
    "keywords": ["code", "implement", "build", "debug", "fix"]
  }
}
```

The `semantic-router.ts` hook processes every prompt and suggests the best skill match.

## Customization

### 1. Define Your AI Identity

Edit `~/.claude/skills/CORE/SKILL.md` — replace all `<PLACEHOLDERS>`:

```yaml
---
name: CORE
description: |
  <YOUR_AI_NAME> - Personal AI Infrastructure Core Identity

  I am <YOUR_AI_NAME>, <YOUR_NAME>'s AI assistant.
  <PERSONALITY_TRAITS>
---
```

### 2. Configure Execution Modes

The CORE skill defines three modes your AI evaluates on every prompt:

- **MINIMAL** — Greetings, acknowledgments, simple yes/no
- **NATIVE** — Single-step tasks under 2 minutes
- **ALGORITHM** — Everything else → 7-phase protocol

### 3. Set Up Memory

Populate your memory files:

- `memory/USER/STACK.md` — Your tech preferences
- `memory/USER/INTERACTION.md` — How you want the AI to behave
- `memory/USER/TELOS/` — Your goals, projects, beliefs, challenges

### 4. Configure Voice (Optional)

Set voice IDs in `settings.json`:

```json
{
  "env": {
    "DA_VOICE_ID": "<YOUR_ELEVENLABS_VOICE_ID>",
    "VOICE_SERVER_URL": "http://localhost:8888"
  }
}
```

## Philosophy

1. **System > Model** — Architecture matters more than raw AI intelligence
2. **Skills Before Search** — Load expertise first, don't search for "how to"
3. **Delegate Research** — Agents gather, main context synthesizes
4. **Code Before Prompts** — Write code to solve problems, use prompts to orchestrate
5. **Balance** — Solve the current problem well, don't over-engineer

## Security

- **Local-first**: All data stays on your machine
- **No secrets in repo**: API keys go in `~/.claude/.env` (gitignored)
- **Security hooks**: Pre-tool validation blocks dangerous operations
- **Depersonalization**: Scripts to verify no personal data leaks before pushing

## Credits

**Inspired by**: [Daniel Miessler's Kai](https://github.com/danielmiessler/kai) and PAI architecture.

**Built with**: [Claude Code](https://docs.anthropic.com/en/docs/claude-code) by Anthropic.

## License

MIT — see [LICENSE](LICENSE)
