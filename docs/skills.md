# Skills

A skill is methodology + structure for a specific kind of work. Ogmios v3 ships 62 skills.

## Activation modes

### Auto-discoverable
Most skills. The semantic router reads `semantic-triggers.json` and the skill's `description` field, matches against the user prompt, and suggests the skill. Claude can also invoke it via the Skill tool.

### On-demand only
Marked with `disable-model-invocation: true` in frontmatter. Activates only via explicit `/skill-name` or programmatic invocation. Examples: `skill-factory`, `document-factory`, all document-format skills (docx, pptx, xlsx, pdf, mermaid).

## The catalogue

### META

Skills for creating other skills and documents.

- `skill-factory` 🔒 — create or upgrade skills against Anthropic spec
- `document-factory` 🔒 — create technical documents (PRD, RFC, ADR)
- `promote-memory` — weekly dual-memory triage
- `delegation` — when to delegate vs do inline
- `pai-upgrade` — process for PAI upstream upgrades

### ENGINEERING

- `engineering` — full-stack development partner
- `architecture` — system design, ADRs, scalability
- `security` — secure coding, OWASP, threat modeling
- `devops` — CI/CD, containers, IaC
- `design` — UI/UX
- `data-analysis` — EDA, statistics, viz
- `createcli` — quick CLI tool authoring
- `scraping` — 4-tier web scraping strategy
- `browser-automation` — interactive Playwright
- `apify` — platform-specific deep scraping

### WRITING

- `chronicle` — chronicles / blog posts (narrative)
- `op-ed` — op-eds / debate articles (thesis-driven)
- `policy-brief` — memos, briefs, decision support
- `social-post` — BlueSky / Mastodon / LinkedIn
- `talking-points` — radio/TV/panel cue cards
- `presentation` — slide decks, keynotes
- `academic` — papers, theses, literature reviews
- `academic-opponent` — peer review of dissertations
- `technical-writing` — README, API docs, tutorials
- `teleprompter` — read-aloud scripts
- `email-register` — email writing with register awareness
- `aphorism` — quote / aphorism database
- `becreative` — divergent ideation

### RESEARCH & ANALYSIS

- `gioia-analysis` — qualitative interview coding
- `knowledge-management` — PKM, Obsidian, Zettelkasten
- `fact-check` — claim verification
- `situation-analysis` — Map / Drill / Act protocol
- `extract-wisdom` — content-adaptive distillation
- `extract-entities` — entity extraction to KNOWLEDGE area
- `evals` — output evaluation rubrics

### THINKING

The closed enumeration loaded by the Algorithm:

- `thinking-firstprinciples` — Socratic decomposition
- `thinking-redteam` — adversarial 8-angle review
- `thinking-council` — 4-advisor deliberation
- `thinking-threatmodel` — 7 horizons × 5 dimensions
- `thinking-science` — hypothesis-driven inquiry
- `systems-thinking` — Iceberg / CausalLoop / Archetypes / Leverage
- `root-cause-analysis` — 5-Whys / Fishbone / Postmortem / IS-IS-NOT

Plus utility:
- `extract-wisdom` — content-adaptive
- `fact-check` — verification
- `situation-analysis` — orientation

### OSINT

- `person-osint` — systematic person investigation
- `financial-osint` — follow the money, beneficial ownership
- `osint-network` — SNA, network mapping
- `geolocation` 🔒 — location identification

### INTELLIGENCE PIPELINE

The four-stage workflow:

- `intelligence-signal` — peripheral scanning
- `intelligence-structure` — analysis, hypothesis testing
- `intelligence-context` — domain validation, implications
- `intelligence-synthesis` — narrative integration, briefs

Workflow: SIGNAL → STRUCTURE → CONTEXT → SYNTHESIS, iterative.

### VAULT & DOCUMENTS

- `obsidian-note` — create/update notes in Obsidian
- `obsidian-vault` — vault-wide operations
- `archive-to-vault` — KNOWLEDGE → vault routing
- `atomize-zettel` — atomic-note suggestions after writing
- `convert-doc` 🔒 — format conversion
- `docx`, `pptx`, `xlsx`, `pdf` 🔒 — format-specific tooling
- `mermaid` 🔒 — diagram generation

### MEDIA

- `audio-pipeline` — transcribe (Whisper), TTS, ffmpeg
- `image-creator` — Gemini Nano Banana Pro / GPT-Image-1

## Skill structure

Every skill is `~/.claude/skills/{name}/SKILL.md` with:

```yaml
---
name: skill-name
description: |
  One sentence purpose.

  [WHAT] What it does concretely.

  [WHEN] Use when: trigger1, trigger2, "trigger phrase". NOT for: conflict-skill.

  [LANGUAGE] Configurable.

  [EXPERTISE] Domain1, domain2.
allowed-tools: Read, Grep, Glob, Write
disable-model-invocation: true   # only if on-demand
---

# Skill Name

[Body with methodology, examples, anti-patterns]
```

Larger skills use progressive disclosure with `workflows/`, `references/`, `templates/` subdirectories.

## Adding your own

Use the `skill-factory` skill:

```
/skill-factory
```

It walks you through creation: triggers, language, NOT-distinctions, tool restrictions, body structure.

After creation:
1. Add an entry to `semantic-triggers.json` (auto-discovery)
2. Add a row to `skills/SKILLS-INDEX.md`
3. Test with 3-5 positive prompts and 2-3 negative prompts

## Modifying a skill

Edit `SKILL.md` directly. Re-test triggers if you changed the description.

## Removing a skill

Move the directory out of `~/.claude/skills/`. Remove from `SKILLS-INDEX.md` and `semantic-triggers.json`.

## Anti-patterns

- Skills that just delegate to a single agent — use the agent directly
- Skills with vague triggers ("write something") — overlap with everything
- Skills with no NOT-distinctions — Claude won't know when not to use them
- Skills over 500 lines — split using progressive disclosure
- Skills that hardcode personal data — won't be portable
