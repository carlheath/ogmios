# Skills Registry

**Ogmios Personal AI - 45 Skills Available**

Last updated: 2026-04-30 (Sprint 3 added promotera-minne; semantic-triggers updated)

## Reading this index

- **Triggers** are *curated* — only the most representative phrases are shown. Full trigger sets live in each skill's frontmatter.
- **Allowed-Tools** lists what the skill specifies in frontmatter. When empty (`—`) the skill inherits no restriction (default = all tools the harness allows).
- **🔒 on-demand** marks skills with `disable-model-invocation: true` — these are NOT auto-selected by Claude based on user input. They activate only via explicit `/skill-name` or programmatic invocation.

## Activation model (decided 2026-04-29)

The previous Tier 1 / Tier 2 markers were never wired into routing — they were decoration. They have been removed.

The system has two real activation modes:

**Auto-discoverable** (36 skills) — Claude selects based on user input, guided by `semantic-triggers.json` and the skill's description. Discovery quality is determined by description specificity and trigger coverage.

**On-demand only** (9 skills) — explicit invocation via `/skill-name` or programmatic call. Marked with 🔒 below. This list is the source of truth:

`skill-factory`, `document-factory`, `convert-doc`, `docx`, `pptx`, `xlsx`, `pdf`, `mermaid`, `geolocation`

## System layer (not a skill)

System-prompt enforcement is handled outside the skill system:

- **MANDATORY RULES** (LANGUAGE / VOICE / ROUTING / DELEGATION / MODES) — injected per prompt by `~/.claude/hooks/prompt-processor.ts`
- **Identity, philosophy, voice purpose, stack, voice mappings** — in `~/.claude/CLAUDE.md` (auto-loaded every session) plus `~/.claude/memory/USER/*`
- **Algorithm protocol (7-phase)** — `~/.claude/system/Algorithm.md` (referenced by prompt-processor when ALGORITHM mode is selected)
- **MCP registry, learnings, session-readback** — separate SessionStart hooks

The previous `skills/CORE/` was a redundant layer that duplicated these enforcements. Removed 2026-04-29 (P4).

---

## META (Skill & Document Creation)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **skill-factory** 🔒 | create skill, new skill, skill template | Read, Grep, Glob, Write |
| **document-factory** 🔒 | create document, PRD, RFC, ADR, tech spec | Read, Grep, Glob, Write |
| **promotera-minne** | promotera minne, dual-memory, veckovis minnesgranskning, inbox-rensning av minne | — (no skill-level filter) |

---

## ENGINEERING (Code & Architecture)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **engineering** | build, implement, code, fix, debug, refactor, optimize, test | — (no skill-level filter) |
| **architecture** | architecture, system design, ADR, tech stack, scalability | Read, Grep, Glob, Write |
| **security** | security, vulnerability, encryption, OWASP, audit | — (no skill-level filter) |
| **devops** | deploy, CI/CD, pipeline, docker, kubernetes, infrastructure | — (no skill-level filter) |
| **design** | design, UI, UX, interface, wireframe, prototype | Read, Grep, Glob, Write |
| **data-analysis** | analyze data, statistics, visualization, SQL, metrics | Read, Grep, Glob, Bash, Write |

---

## WRITING (Content Creation)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **carl-kronika** | krönika, bloggtext, bloggpost | Read, Grep, Glob, Write, Task, WebFetch, WebSearch |
| **debatt** | debattartikel, debatt, opinion piece, op-ed, DN Debatt | Read, Grep, Glob, Write |
| **pm-policy** | PM, promemoria, policy brief, beslutsunderlag | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **some** | sociala medier, SoMe, BlueSky, Mastodon, LinkedIn | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **talepunkter** | talepunkter, talking points, radiointervju, tal, panel | Read, Grep, Glob, Write |
| **presentation** | föreläsning, presentation, keynote, workshop, panel | Read, Grep, Glob, Write |
| **academic** | akademisk, uppsats, avhandling, paper, thesis, litteraturöversikt, peer-reviewed, hitta källor, IMRAD (sv/en) | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **academic-opponent** | opponent, opponera, granska avhandling, peer review, slutseminarium, disputation | Read, Grep, Glob, Bash, Write, WebSearch, WebFetch |
| **technical-writing** | document, README, tutorial, guide, API docs | Read, Grep, Glob, Write |
| **svensk-skrift** | polera texten, gör den mer som mig, säkra rösten, förbättra svenskan, rensa AI-mönster | Read, Grep, Glob, Write, Edit |
| **prompt-manus** | manus för prompter, teleprompter, läsmanus, uppläsningsmanus, voiceover-manus | Read, Grep, Glob, Write |

---

## RESEARCH & ANALYSIS

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **gioia-analysis** | gioia, intervjuanalys, transkriptanalys, kvalitativ kodning | Read, Grep, Glob, Write |
| **knowledge-management** | PKM, organize, structure, Obsidian, Zettelkasten | Read, Grep, Glob, Write |
| **granska** | granska, faktagranska, verifiera, quality check | Read, Grep, Glob, WebFetch, WebSearch, Task |
| **situationsanalys** | hjälp mig förstå, vad behöver jag veta om, okänt område | Read, Grep, Glob, Write, WebFetch, WebSearch |

**Note:** `research` (litteratursök/källutvärdering) konsoliderad in i `academic` 2026-04-29.

---

## THINKING (Structured Reasoning)

| Skill | Purpose | Triggers | Allowed-Tools |
|-------|---------|----------|---------------|
| **thinking-rad** | 4-perspektiv deliberation | råd, rådslå, council, multipla perspektiv | Read, Grep, Glob, Write, WebSearch, WebFetch |
| **thinking-redteam** | Adversarial 8-vinkel analys | red team, hitta svagheter, stress test, djävulens advokat | Read, Grep, Glob, WebSearch, WebFetch |
| **thinking-firstprinciples** | Fundamental nedbrytning | first principles, grundprinciper, bryt ner | Read, Grep, Glob, WebSearch, WebFetch |
| **thinking-hotmodell** | 7 tidshorisonter x 5 hotdimensioner | hotmodell, threat model, framtidsanalys | Read, Grep, Glob, WebSearch, WebFetch |
| **thinking-science** | Hypotes-experiment-iteration | hypotes, experiment, vetenskaplig metod | Read, Grep, Glob, Write, WebSearch, WebFetch, Bash |

---

## OSINT (Intelligence & Investigation)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **person-osint** | personundersökning, bakgrundskontroll, due diligence, vem är | Read, Grep, Glob, WebFetch, WebSearch, Bash |
| **ekonomisk-osint** | follow the money, ägarstruktur, beneficial owner, sanktioner | Read, Grep, Glob, WebFetch, WebSearch, Bash |
| **osint-natverk** | nätverksanalys, kartlägg nätverk, kopplingar mellan, SNA, påverkansnätverk | Read, Grep, Glob, Write, WebFetch, WebSearch, Bash |
| **geolocation** 🔒 | geolocate, identify location, where is this | Read, Grep, Glob, WebFetch, WebSearch |

---

## OMVÄRLD (Integrated Analysis Pipeline)

| Skill | Role | Triggers | Allowed-Tools |
|-------|------|----------|---------------|
| **omvarld-signal** | Peripheral scanner | omvärldsbevakning, signalspaning | Read, Grep, Glob, WebFetch, WebSearch |
| **omvarld-struktur** | Analyst & methodology | hypotesprövning, källkritik, ACH | Read, Grep, Glob |
| **omvarld-kontext** | Domain anchor | implikationsanalys, validering | Read, Grep, Glob |
| **omvarld-syntes** | Narrative integrator | lägesbild, scenariobeskrivning | Read, Grep, Glob, Write |

**Workflow:** SIGNAL -> STRUKTUR -> KONTEXT -> SYNTES (iterative)

---

## VAULT & DOCUMENTS (File Operations)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **arkivet-anteckning** | anteckning, minnesanteckning, metadata, arkivet | Read, Grep, Glob, Write, Edit, Bash, Agent |
| **arkivet-forvaltning** | vault health, vault underhåll, bulk metadata, fixa alla filer, sortera unsorted, orphans, deadends, organisera valvet | Read, Grep, Glob, Write, Edit, Bash, Agent |
| **convert-doc** 🔒 | konvertera, pdf to markdown, docx to md | — (no skill-level filter) |
| **docx** 🔒 | Word doc, .docx, report, memo, letterhead | — (no skill-level filter) |
| **pptx** 🔒 | slide deck, .pptx, presentation file | — (no skill-level filter) |
| **xlsx** 🔒 | spreadsheet, .xlsx, .csv, financial model | — (no skill-level filter) |
| **pdf** 🔒 | PDF, merge PDF, fill form, extract text | — (no skill-level filter) |
| **mermaid** 🔒 | diagram, flowchart, sequence diagram, ER diagram, Gantt, mindmap, C4, state diagram | Read, Write, Edit |

---

## Agents (Research & Processing Workers)

Agents run as subprocesses for specialized research and processing tasks.

| Agent | Role | Triggers | Model |
|-------|------|----------|-------|
| **omvarld-researcher** | Omvärldsresearch | geopolitik, security, Nordic/Baltic | sonnet |
| **kronika-researcher** | Krönika research | /kronika, chronicle research | sonnet |
| **person-researcher** | Person profiles | person research, vem är, prepare meeting | sonnet |
| **social-researcher** | Social media monitoring | bluesky, social media, trending | sonnet |
| **source-processor** | Source to Notes | readwise, zotero, source to note | sonnet |
| **meeting-processor** | Meeting to Actions | mötesanteckningar, extract actions | sonnet |
| **project-processor** | Project reports | projektrapport, status report | sonnet |
| **academic-researcher** | PhD research | doktorand, avhandling, literature review | sonnet |
| **ml-researcher** | ML/AI research | huggingface, ai models, machine learning | sonnet |
| **ux-researcher** | UX/Design research | design patterns, accessibility, user testing | sonnet |
| **code-engineer** | Code review | review code, code quality | sonnet |
| **security-engineer** | Security audit | security audit, OWASP, auth review | sonnet |
| **test-engineer** | Test automation | write tests, test coverage | sonnet |

**Location:** `~/.claude/agents/[agent-name].md`

**Principle:** Agents GATHER, main context SYNTHESIZES

---

## Voice System

**Single Voice: George (British)**
- Voice ID: `JBFqnCBsd6RMkjVDRZzb`
- Used for all voice notifications (English only)

---

## Skill Locations

All skills at: `~/.claude/skills/[skill-name]/SKILL.md`

---

## Maintenance

**Add skill:** Create `skills/[name]/SKILL.md` → Add to this index → Test triggers via semantic-router

**Update:** Re-review trigger patterns when usage data shows mismatch (skill triggers wrong, or fails to trigger when expected)

**Remove:** Move skill directory out of `~/.claude/skills/` → Remove from index → Document rationale in `~/.claude/memory/learnings/`

**Note:** No `_archive/` directory currently exists. Previous archived skills (code2context, mem-search, osint-person, searxng-search, hemnet, mcp-tools) have been fully removed from disk. The empty section was removed from this index 2026-04-29.
