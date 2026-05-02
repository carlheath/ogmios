# Ogmios Capabilities — closed enumeration

The **canonical list** of thinking-capabilities the Algorithm PLAN phase may select from. The list is a subset of the agent registry (every agent with skill + MCP whitelist) — Capabilities.md is specifically for **qualitative reasoning**.

**Principle from Miessler PAI v6.3.0:** inventing a thinking-capability name at run-time that isn't on this list is a **PHANTOM thinking capability** and counts as a CRITICAL FAILURE in the Capability-Name Audit Gate.

**Version-bump rule:** new thinking-capabilities are added by editing this file and bumping the Algorithm minor version. Never via ad-hoc invention.

## Canonical thinking-capabilities

| Skill | Role |
|-------|------|
| **thinking-firstprinciples** | Socratic deconstruction and rebuild. Hard/soft/assumption classification. |
| **thinking-redteam** | 8 adversarial angles. Optional cross-vendor pairing at Advanced+. |
| **thinking-council** | 4-advisor deliberation. Round-by-round format. |
| **thinking-threatmodel** | 7 time horizons × 5 threat dimensions. World-threat-model adapted. |
| **thinking-science** | Hypothesis-driven loop. Minimum 3 hypotheses, falsifiability, micro/meso/macro. |
| **systems-thinking** | 5 workflows: Iceberg, CausalLoop, FindArchetype, FindLeverage, ConceptMap. |
| **root-cause-analysis** | 5 methods: 5-whys, fishbone, postmortem, fault-tree, IS/IS-NOT. |
| **extract-wisdom** | Content-adaptive wisdom extraction across 5 depth levels. |
| **fact-check** | Critical review of text, arguments, code. |
| **situation-analysis** | 3-phase situational orientation (Map / Drill / Act). |

## Capability count rule

The Algorithm PLAN phase selects X capabilities based on effort tier:

| Tier | Thinking-floor (HARD) | Total min capabilities |
|------|------------------------|--------------------------|
| Standard | 0-1 | 1-2 |
| Extended | ≥2 | 3-5 |
| Advanced | ≥4 | 4-7 |
| Deep | ≥6 | 6-10 |
| Comprehensive | ≥8 | 8-15 |

**Hard-floor on thinking** = cannot be relaxed via "show your math". Under-floor is a verification failure.

## Capability-Name Audit Gate

At the OBSERVE→THINK transition:
1. Read the selected capabilities from the PRD `🏹 CAPABILITIES SELECTED` block.
2. For each name: match verbatim against the list above.
3. No match → **CRITICAL FAILURE.** Block until the list is corrected.

## Distinction: Capabilities ⊂ AGENTS.md

- **Capabilities.md** (this file) = thinking skills for the Algorithm PLAN phase. Pure qualitative reasoning domain.
- **AGENTS.md** = all agents (research, coding, audit, image) with skill + MCP whitelist per agent.

Capabilities.md is a **subset** of the available agent tooling. Not a competing document.

## Other capability types (reference, not thinking)

For a complete picture of the available capability surface, see the skills listing in the system prompt and `~/.claude/skills/SKILLS-INDEX.md`. Categories typically include:

- **Writing skills:** chronicle, op-ed, policy-brief, teleprompter, presentation, talking-points, social-post, technical-writing
- **Vault skills:** obsidian-note, obsidian-vault, atomize-zettel, archive-to-vault
- **OSINT skills:** person-osint, financial-osint, osint-network, geolocation
- **Research:** academic, academic-opponent, gioia-analysis, knowledge-management
- **Other:** design, devops, security, situation-analysis, ux

These **may be listed as capabilities in the PRD** but do not count toward the thinking-floor. They contribute to the total capability count.

## Version history

- **v3.0 (2026-05-02):** initial public release. 10 thinking skills as canonical. Capability ⊂ AGENTS boundary clarified.
