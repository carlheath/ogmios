# Skills Registry

**Ogmios v3.0 — Skills Available**

## Reading this index

- **Triggers** are *curated* — only the most representative phrases are shown. Full trigger sets live in each skill's frontmatter.
- **Allowed-Tools** lists what the skill specifies in frontmatter. When empty (`—`) the skill inherits no restriction (default = all tools the harness allows).
- **🔒 on-demand** marks skills with `disable-model-invocation: true` — these are NOT auto-selected by Claude based on user input. They activate only via explicit `/skill-name` or programmatic invocation.

## Activation model

The system has two real activation modes:

**Auto-discoverable** — Claude selects based on user input, guided by `semantic-triggers.json` and the skill's description. Discovery quality is determined by description specificity and trigger coverage.

**On-demand only** — explicit invocation via `/skill-name` or programmatic call. Marked with 🔒 below.

`skill-factory`, `document-factory`, `convert-doc`, `docx`, `pptx`, `xlsx`, `pdf`, `mermaid`, `geolocation`

## System layer (not a skill)

System-prompt enforcement is handled outside the skill system:

- **MANDATORY RULES** (LANGUAGE / VOICE / ROUTING / DELEGATION / MODES) — injected per prompt by `~/.claude/hooks/prompt-processor.ts`
- **Identity, philosophy, voice purpose, stack, voice mappings** — in `~/.claude/CLAUDE.md` (auto-loaded every session) plus `~/.claude/memory/USER/*`
- **Algorithm protocol (7-phase)** — `~/.claude/system/Algorithm.md` (referenced by prompt-processor when ALGORITHM mode is selected)
- **MCP registry, learnings, session-readback** — separate SessionStart hooks

---

## META (Skill & Document Creation)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **skill-factory** 🔒 | create skill, new skill, skill template | Read, Grep, Glob, Write |
| **document-factory** 🔒 | create document, PRD, RFC, ADR, tech spec | Read, Grep, Glob, Write |
| **promote-memory** | promote memory, dual-memory review, memory inbox | — |
| **delegation** | delegate, agent selection, subagent_type | — |
| **pai-upgrade** | upgrade fork against upstream PAI, PAI release | Read, Grep, Glob, Write |

---

## ENGINEERING (Code & Architecture)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **engineering** | build, implement, code, fix, debug, refactor, optimize, test | — |
| **architecture** | architecture, system design, ADR, tech stack, scalability | Read, Grep, Glob, Write |
| **security** | security, vulnerability, encryption, OWASP, audit | — |
| **devops** | deploy, CI/CD, pipeline, docker, kubernetes, infrastructure | — |
| **design** | design, UI, UX, interface, wireframe, prototype | Read, Grep, Glob, Write |
| **data-analysis** | analyze data, statistics, visualization, SQL, metrics | Read, Grep, Glob, Bash, Write |
| **createcli** | new CLI tool, build script, command-line utility | Read, Write, Bash |
| **scraping** | scrape, fetch URL, crawl, extract content | Read, Write, WebFetch, Bash |
| **browser-automation** | playwright, browser, click, screenshot, fill form | Bash, Read, Write |
| **apify** | platform-specific scrape, deep scrape, instagram/linkedin scrape | Bash, Read, Write |

---

## WRITING (Content Creation)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **chronicle** | chronicle, blog post, opinion piece, short reflection | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **op-ed** | op-ed, debate article, opinion piece, argumentative | Read, Grep, Glob, Write |
| **policy-brief** | policy brief, PM, memorandum, decision support, briefing | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **social-post** | social media, BlueSky, Mastodon, LinkedIn post, thread | Read, Grep, Glob, Write |
| **talking-points** | talking points, radio interview, panel, media prep | Read, Grep, Glob, Write |
| **presentation** | lecture, presentation, keynote, workshop, panel | Read, Grep, Glob, Write |
| **academic** | academic, paper, thesis, dissertation, literature review, peer-reviewed | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **academic-opponent** | opponent, peer review, critique paper, dissertation review | Read, Grep, Glob, Bash, Write, WebSearch, WebFetch |
| **technical-writing** | document, README, tutorial, guide, API docs | Read, Grep, Glob, Write |
| **teleprompter** | teleprompter, voiceover script, read-aloud script | Read, Grep, Glob, Write |
| **email-register** | draft email, reply to, professional email, formal email | Read, Grep, Glob, Write |
| **aphorism** | aphorism, quote, citable line, quotable, wisdom-quote | Read, Grep, Glob, Write |
| **becreative** | creative ideation, generate ideas, brainstorm, lateral thinking | Read, Grep, Glob, Write |

---

## RESEARCH & ANALYSIS

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **gioia-analysis** | gioia, interview analysis, qualitative coding, transcript | Read, Grep, Glob, Write |
| **knowledge-management** | PKM, organize, structure, Obsidian, Zettelkasten | Read, Grep, Glob, Write |
| **fact-check** | fact-check, verify, source check, quality check | Read, Grep, Glob, WebFetch, WebSearch, Task |
| **situation-analysis** | help me understand, what should I know, unknown domain | Read, Grep, Glob, Write, WebFetch, WebSearch |
| **extract-wisdom** | extract wisdom, key takeaways, distill, podcast/article analysis | Read, Grep, Glob, Write |
| **extract-entities** | extract entities, identify people/organizations, mining from text | Read, Grep, Glob, Write |
| **evals** | evaluate, score, "is this good enough?", quality rating | Read, Grep, Glob, Write |

---

## THINKING (Structured Reasoning)

| Skill | Purpose | Triggers | Allowed-Tools |
|-------|---------|----------|---------------|
| **thinking-council** | 4-advisor deliberation | council, deliberate, multiple perspectives | Read, Grep, Glob, Write, WebSearch, WebFetch |
| **thinking-redteam** | Adversarial 8-angle analysis | red team, find weaknesses, stress test, devil's advocate | Read, Grep, Glob, WebSearch, WebFetch |
| **thinking-firstprinciples** | Fundamental decomposition | first principles, decompose, break down | Read, Grep, Glob, WebSearch, WebFetch |
| **thinking-threatmodel** | 7 time horizons × 5 threat dimensions | threat model, futures analysis, time horizons | Read, Grep, Glob, WebSearch, WebFetch |
| **thinking-science** | Hypothesis-experiment iteration | hypothesis, experiment, scientific method | Read, Grep, Glob, Write, WebSearch, WebFetch, Bash |
| **systems-thinking** | Causal loops, archetypes, leverage points | systems thinking, feedback loops, archetypes | Read, Grep, Glob, Write |
| **root-cause-analysis** | 5-whys, fishbone, postmortem, IS/IS-NOT | root cause, RCA, postmortem, fault tree | Read, Grep, Glob, Write |

---

## OSINT (Intelligence & Investigation)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **person-osint** | person research, background check, due diligence, who is | Read, Grep, Glob, WebFetch, WebSearch, Bash |
| **financial-osint** | follow the money, ownership structure, beneficial owner, sanctions | Read, Grep, Glob, WebFetch, WebSearch, Bash |
| **osint-network** | network analysis, map connections, SNA, influence networks | Read, Grep, Glob, Write, WebFetch, WebSearch, Bash |
| **geolocation** 🔒 | geolocate, identify location, where is this | Read, Grep, Glob, WebFetch, WebSearch |

---

## INTELLIGENCE (Integrated Analysis Pipeline)

| Skill | Role | Triggers | Allowed-Tools |
|-------|------|----------|---------------|
| **intelligence-signal** | Peripheral scanner | horizon scanning, signal detection, weak signals | Read, Grep, Glob, WebFetch, WebSearch |
| **intelligence-structure** | Analyst & methodology | hypothesis testing, source criticism, ACH | Read, Grep, Glob |
| **intelligence-context** | Domain anchor | implications analysis, validation | Read, Grep, Glob |
| **intelligence-synthesis** | Narrative integrator | situation report, scenario, strategic summary | Read, Grep, Glob, Write |

**Workflow:** SIGNAL → STRUCTURE → CONTEXT → SYNTHESIS (iterative)

---

## VAULT & DOCUMENTS (File Operations)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **obsidian-note** | new note, note metadata, create card, Zettelkasten note | Read, Grep, Glob, Write, Edit, Bash, Agent |
| **obsidian-vault** | vault health, bulk metadata, sort unsorted, orphans, organize vault | Read, Grep, Glob, Write, Edit, Bash, Agent |
| **archive-to-vault** | archive to vault, save to vault, route to vault | Read, Grep, Glob, Write, Edit |
| **atomize-zettel** | atomize, zettelkasten closure, atomic notes, after-text linking | Read, Grep, Glob, Write |
| **convert-doc** 🔒 | convert, pdf to markdown, docx to md | — |
| **docx** 🔒 | Word doc, .docx, report, memo, letterhead | — |
| **pptx** 🔒 | slide deck, .pptx, presentation file | — |
| **xlsx** 🔒 | spreadsheet, .xlsx, .csv, financial model | — |
| **pdf** 🔒 | PDF, merge PDF, fill form, extract text | — |
| **mermaid** 🔒 | diagram, flowchart, sequence diagram, ER diagram, Gantt, mindmap, C4 | Read, Write, Edit |

---

## MEDIA (Audio & Image)

| Skill | Triggers | Allowed-Tools |
|-------|----------|---------------|
| **audio-pipeline** | transcribe, TTS, voice-over, podcast, audio extract | Bash, Read, Write |
| **image-creator** | generate image, illustration, AI image, cover image | Bash, Read, Write |

---

## Agents (Research & Processing Workers)

Agents run as subprocesses for specialized research and processing tasks. See `~/.claude/agents/AGENTS.md` for the full registry.

| Agent | Role | Model |
|-------|------|-------|
| **intelligence-researcher** | geopolitics, security, foreign affairs | sonnet |
| **chronicle-researcher** | chronicle/opinion-piece research | sonnet |
| **person-researcher** | person profiles | sonnet |
| **social-researcher** | social-media monitoring | sonnet |
| **source-processor** | source-to-note | sonnet |
| **meeting-processor** | meeting-to-actions | sonnet |
| **project-processor** | project reports | sonnet |
| **academic-researcher** | dissertation/paper research | sonnet |
| **ml-researcher** | ML/AI research | sonnet |
| **ux-researcher** | UX/Design research | sonnet |
| **code-engineer** | code review (explicit-only) | haiku |
| **security-engineer** | security audit (explicit-only) | sonnet |
| **test-engineer** | test automation (explicit-only) | sonnet |
| **gemini-researcher** | long-context research | cross-vendor |
| **cato-auditor** | cross-vendor adversarial review | cross-vendor |
| **image-creator** | image generation | cross-vendor |
| **forge-coder** | cross-vendor code production | cross-vendor |

**Location:** `~/.claude/agents/[agent-name].md`

**Principle:** agents GATHER, main context SYNTHESIZES.

---

## Voice System (optional)

Voice notifications use a configurable ElevenLabs voice. Set `DA_VOICE_ID` in settings.json or skip the voice system entirely.

---

## Skill Locations

All skills at: `~/.claude/skills/[skill-name]/SKILL.md`

---

## Maintenance

**Add skill:** create `skills/[name]/SKILL.md` → add to this index → test triggers via semantic-router.

**Update:** re-review trigger patterns when usage data shows mismatch.

**Remove:** move the skill directory out of `~/.claude/skills/` → remove from this index → document the rationale in `~/.claude/memory/learnings/`.
