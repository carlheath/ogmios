# Ogmios — Personal AI Infrastructure for Claude Code

Turn Claude Code into a structured thinking partner with persistent memory, specialized agents, and event-driven automation.

**v3.0** — May 2026

---

## What this is

Ogmios is an opinionated personal-AI configuration for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). It composes memory, skills, agents, and hooks into a coherent system rather than a pile of prompts.

**It's for** researchers, writers, analysts, and knowledge workers who live in markdown and CLI.

**It's not** a general chatbot wrapper or a SaaS product. It's a configuration that ships as files in `~/.claude/`.

## What's new in v3

- **62 domain skills** — chronicle, op-ed, policy-brief, intelligence pipeline, OSINT, Zettelkasten, thinking patterns, RCA, systems thinking, more
- **16 specialised agents** — research workers, processing agents, cross-vendor agents (Gemini, GPT-5)
- **The Algorithm v3.0** — 7-phase execution protocol with hard-floor capability enforcement and Deutsch's hard-to-vary criteria
- **Capability audit** — every selected capability must be invoked via tool call, no phantoms
- **SkillGuard / DelegationGuard / RatingCapture hooks** — enforcement and feedback at the harness level
- **Dual-memory architecture** — project auto-memory inbox + curated global memory, with a promotion flow
- **Cross-vendor support** — Gemini Pro 2.5 for long-context, GPT-5 for production code, parallel review via cato-auditor
- **Idempotent installer** — `install.sh` with backup, doctor mode, and placeholder bootstrap

## Philosophy

1. **System > Model.** Architecture matters more than raw AI intelligence.
2. **Code before prompts.** Determinism in code, orchestration in prompts.
3. **Skills before search.** Domain expertise loaded as methodology, not Googled.
4. **Delegate research, synthesize in main context.** Agents gather, you connect.
5. **Lagom.** Solve the current problem; don't invent the next ten.
6. **Local-first.** Your data, your filesystem, your terms.

See [PHILOSOPHY.md](PHILOSOPHY.md) for the longer version.

## Inspiration and lineage

- **Daniel Miessler / Kai / PAI** — the architectural ancestor. Ogmios is a derivative port with its own choices. See [INSPIRATION.md](INSPIRATION.md) for credits.
- **Anthropic / Claude Code** — the host platform; hooks API; subagents; skills.
- **Obsidian** — markdown files as the primary substrate.
- **Niklas Luhmann / Zettelkasten** — atomic notes, linking, emergent structure.
- **Andy Matuschak / evergreen notes** — concept-orientation, dense linking.
- **Toyota / Ishikawa / Reason / Google SRE** — root-cause-analysis tradition.
- **Donella Meadows / Senge / Forrester** — systems-thinking lens.
- **Gioia** — qualitative research methodology.

## Quick start

### Prerequisites

- macOS or Linux
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed
- [Bun](https://bun.sh) (the installer offers to install it if missing)
- git

### Install

```bash
# Clone
git clone https://github.com/carlheath/ogmios.git
cd ogmios

# Read the installer first (recommended)
less install.sh

# Run it
./install.sh
```

The installer:
1. Backs up any existing `~/.claude/` to `~/.claude.backup-{timestamp}`
2. Copies the v3 files (preserving your `memory/USER/` if it exists)
3. Runs `bun install` for hooks
4. Runs `bootstrap.ts` to substitute placeholders (your name, AI name, language, vault path)
5. Verifies the install

### Verify

```bash
./install.sh --doctor
```

### Customise

After install, configure your personal data:

```bash
$EDITOR ~/.claude/memory/USER/VOICE.md          # writing style
$EDITOR ~/.claude/memory/USER/STACK.md          # tech stack
$EDITOR ~/.claude/memory/USER/INTERACTION.md    # how you want the AI to behave
$EDITOR ~/.claude/memory/USER/TELOS/NARRATIVES.md  # who you are
```

API keys (optional, for cross-vendor agents):

```bash
$EDITOR ~/.claude/.env
# Add: ANTHROPIC_API_KEY=...
# Add: OPENAI_API_KEY=...    (for forge-coder, cato-auditor, image-creator)
# Add: GEMINI_API_KEY=...    (for gemini-researcher, image-creator)
# Add: ELEVENLABS_API_KEY=...  (for voice / audio-pipeline)
```

## Documentation

- [Getting started](docs/getting-started.md)
- [The Algorithm](docs/algorithm.md)
- [Skills](docs/skills.md)
- [Agents](docs/agents.md)
- [Hooks](docs/hooks.md)
- [Memory](docs/memory.md)
- [MCP integration](docs/mcp.md)
- [Customisation](docs/customization.md)
- [Obsidian integration](docs/obsidian-integration.md)
- [Voice (optional)](docs/voice.md)

## Architecture

```
~/.claude/
├── CLAUDE.md                     # Loaded every session
├── settings.json                 # Hooks, permissions, env
├── statusline-command.sh
├── semantic-triggers.json        # Skill auto-discovery routing
│
├── system/
│   ├── Algorithm.md              # 7-phase execution protocol
│   └── Capabilities.md           # Closed enumeration of thinking-skills
│
├── rules/
│   ├── behaviour.md              # Universal rules
│   └── steering-rules-system.md  # Security + operational
│
├── skills/                       # 62 skills
│   ├── SKILLS-INDEX.md
│   ├── chronicle/SKILL.md
│   ├── op-ed/SKILL.md
│   ├── policy-brief/SKILL.md
│   ├── intelligence-{signal,structure,context,synthesis}/
│   ├── thinking-{firstprinciples,redteam,council,threatmodel,science}/
│   ├── obsidian-{note,vault}/
│   ├── atomize-zettel/, archive-to-vault/
│   ├── osint-network/, person-osint/, financial-osint/
│   ├── root-cause-analysis/, systems-thinking/, situation-analysis/
│   └── ... (full list in skills/SKILLS-INDEX.md)
│
├── agents/                       # 16 agents
│   ├── AGENTS.md
│   ├── academic-researcher.md
│   ├── chronicle-researcher.md
│   ├── intelligence-researcher.md
│   ├── person-researcher.md
│   ├── meeting-processor.md
│   ├── source-processor.md
│   ├── project-processor.md
│   ├── social-researcher.md
│   ├── ml-researcher.md
│   ├── ux-researcher.md
│   ├── code-engineer.md          # explicit-only
│   ├── security-engineer.md      # explicit-only
│   ├── test-engineer.md          # explicit-only
│   ├── gemini-researcher.md      # cross-vendor
│   ├── cato-auditor.md           # cross-vendor
│   ├── forge-coder.md            # cross-vendor
│   └── image-creator.md          # cross-vendor
│
├── hooks/                        # 25+ event-driven scripts
│   ├── prompt-processor.ts       # Mode/tier classification
│   ├── semantic-router.ts        # Skill auto-discovery
│   ├── SkillGuard.hook.ts        # Block phantom skills
│   ├── DelegationGuard.hook.ts   # Specialist nudges
│   ├── RatingCapture.hook.ts     # User feedback
│   ├── CapabilityAudit.hook.ts   # Algorithm verification
│   └── ... (all in hooks/PIPELINE.md)
│
├── scripts/                      # 20+ utility CLIs
│   ├── say                       # Voice notifications
│   ├── ogmios-health-check.ts
│   ├── depersonalize-check.sh
│   └── ...
│
└── memory/
    ├── USER/                     # Your personal data
    ├── SYSTEM/                   # Technical patterns
    ├── WORK/                     # PRDs from Algorithm
    ├── learnings/                # Auto-extracted patterns
    └── KNOWLEDGE/                # Optional structured store
```

## Security

- **Local-first.** All data in `~/.claude/`. Nothing leaves the machine in normal operation.
- **No secrets in repo.** API keys live in `~/.claude/.env` (gitignored).
- **Security hooks.** `security-validator.ts` blocks dangerous Bash patterns at the harness level.
- **Cross-vendor data.** When you use Gemini or GPT-5 agents, that data goes to the respective vendor. Disable in `agents/AGENTS.md` if you don't want to.
- **Depersonalisation script.** `scripts/depersonalize-check.sh` (with `depersonalize-config.sh` you customise) verifies no personal data leaked before pushing your fork.

See [SECURITY.md](SECURITY.md).

## Contributing

This is shared as inspiration, not a maintained product. PRs are welcome but I cannot guarantee response times. Fork freely.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Built with [Claude Code](https://docs.anthropic.com/en/docs/claude-code) by Anthropic.

Inspired by [Daniel Miessler's PAI](https://github.com/danielmiessler/PAI). Ogmios v3 ports the architectural pattern with its own opinions on multilingual context, qualitative research workflow, and Obsidian/Zettelkasten integration. See [INSPIRATION.md](INSPIRATION.md) for the full picture.

## License

MIT — see [LICENSE](LICENSE).
