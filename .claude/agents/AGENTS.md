# AGENTS — Ogmios agent-katalog

Navigations-dokument över alla agenter i `~/.claude/agents/`. Skapad i PAI 5.0-uppgraderingen Sektion 4.

**Roll:** Navigations-doc, INTE kärnartefakt. semantic-router fortsätter läsa `~/.claude/hooks/semantic-triggers.json`. AGENTS.md är för Carl-transparens + framtida konsumenter (DelegationGuard nudges, vecko-rapport).

**Bevarandekrav:** code-engineer + security-engineer + test-engineer förblir explicit-only (Sprint 4 / F3.3-fix). Får INTE auto-discoveras.

## Befintliga 13 agenter

| Agent | Modell | Triggers (sammanfattat) | Skills (rekommenderade) | MCP (rekommenderade) | Status |
|-------|--------|-------------------------|--------------------------|------------------------|--------|
| **academic-researcher** | sonnet | phd, doktorand, avhandling, thesis, dissertation, litteraturöversikt | academic, granska | zotero, arxiv, kb | aktiv |
| **kronika-researcher** | sonnet | krönika, chronicle, opinion piece, bloggtext | carl-kronika, granska | exa, brightdata, searxng | aktiv |
| **omvarld-researcher** | sonnet | omvärld, geopolitik, hybridhot, Nordic, Baltic, ryssland, NATO | omvarld-* (signal/struktur/kontext/syntes) | exa, searxng, brightdata, kb | aktiv |
| **person-researcher** | sonnet | person research, vem är, who is, personakt, bakgrund om | person-osint, ekonomisk-osint | linkedin, exa, brightdata | aktiv |
| **meeting-processor** | sonnet | mötesanteckningar, process meeting, åtgärder från möte | arkivet-anteckning, granska | obsidian | aktiv |
| **project-processor** | sonnet | projektrapport, statusrapport, leveransrapport, projektsammanfattning | arkivet-anteckning, technical-writing | obsidian | aktiv |
| **source-processor** | sonnet | readwise, zotero, bearbeta källa, source to note | arkivet-anteckning, granska | obsidian, zotero, brightdata | aktiv |
| **ml-researcher** | sonnet | ml, ai models, huggingface, machine learning | engineering, technical-writing | huggingface, context7 | aktiv |
| **social-researcher** | sonnet | bluesky, sociala medier, social listening | some, granska | bluesky | aktiv |
| **ux-researcher** | sonnet | ux, design patterns, tillgänglighet, accessibility | design | exa, brightdata | aktiv |
| **code-engineer** | haiku | (EXPLICIT-ONLY: @code-engineer eller "code review" namnge) | engineering, security | github, context7 | explicit-only |
| **security-engineer** | (sonnet?) | (EXPLICIT-ONLY: @security-engineer eller "security audit" namnge) | security, engineering | github, context7 | explicit-only |
| **test-engineer** | (sonnet?) | (EXPLICIT-ONLY: @test-engineer eller "test coverage" namnge) | engineering | github, context7 | explicit-only |

## Nya agenter (PAI 5.0-uppgradering Fas 4)

| Agent | Modell + bridge | Roll | Skills | MCP | API-script |
|-------|-----------------|------|--------|------|------------|
| **gemini-researcher** | opus dirigent + Gemini Pro 2.5 | Långkontext-research (NATO-rapporter, SOU, paper-batch) | omvarld-* | exa, searxng | `~/.claude/scripts/call-gemini` |
| **cato-auditor** | opus dirigent + Gemini + GPT cross-check | Cross-vendor adversarial review av krönika/PM/kod | granska, thinking-redteam | (none direct) | `~/.claude/scripts/call-cross-vendor` |
| **bild-skapare** | opus dirigent + Gemini Nano Banana Pro / GPT-Image-1 | Bilder för bloggposter, presentationer, sociala medier | (none) | (none direct) | `~/.claude/scripts/call-image-api` |
| **forge-coder** | opus dirigent + GPT-5 (direkt API, ej codex CLI) | Cross-vendor code producer för viktiga kod-projekt | engineering, security, technical-writing | github, context7 | `~/.claude/scripts/call-openai-code` |

## Orkestrerings-regler

### När anropa specialist-agent (auto-discovery)
- Trigger-fras matchar agent-description (semantic-router-detection)
- DelegationGuard nudgar mot specialist om general-purpose valdes med matchande trigger
- Algorithm PLAN-fas vid Advanced+ tier väljer minst 1 agent från denna lista (om triggers matchar)

### När INTE anropa specialist
- Carls explicita-only-agenter (code-engineer, security-engineer, test-engineer) — bara vid `@agent-name` eller direkt namngivning
- Triviala uppgifter där main-context-kompetens räcker

### Cross-vendor-default

| Situation | Default agent | Anledning |
|-----------|---------------|-----------|
| Stora dokument (NATO/SOU/papers) | gemini-researcher | Gemini Pro 2.5 har 2M-token-fönster |
| Krönika/PM/kod kvalitetsgranskning vid Advanced+ | cato-auditor | Cross-vendor-perspektiv mot blind-fläckar |
| Bilder för publik delning | bild-skapare | Carl-review före publicering |
| Komplex kod-uppgift | forge-coder | Cross-vendor producer för production-grade kod |

### Säkerhetspolicy (cross-vendor)

**cato-auditor används INTE för:**
- Sjukvårdsberedskap-material
- NATO-relaterat material (klassat eller kontextuellt känsligt)
- Personuppgifter (utöver publik OSINT)

**Bild-skapare:** alla genererade bilder Carl-review före publik användning.

**Cross-vendor data:** alla anrop till Gemini + OpenAI skickar data till tredje part. Inte aktivera för känsliga kontext.

## Anropsflöde

```
Carl prompt
  ↓
prompt-processor (mode + tier classification)
  ↓
semantic-router (triggers semantic-triggers.json)
  ↓
DelegationGuard (nudgar mot specialist om matchning)
  ↓
[Carl/AI väljer agent]
  ↓
Task tool → agent
  ↓
agent läser CONTEXT_ROUTING / sina skills / sina MCP
  ↓
[För cross-vendor: agent shellar till call-gemini/call-cross-vendor/etc]
  ↓
agent returnerar output
  ↓
PostToolUse:Task → CapabilityAudit emit capability.invoked event
```

## Versionshistorik

- **2026-05-01 v1.0:** Initial AGENTS.md vid PAI 5.0-uppgradering Sektion 4. 13 befintliga + 4 nya agenter dokumenterade.

## Beroende-pekare

- **semantic-triggers.json** (`~/.claude/hooks/semantic-triggers.json`) — router-input för auto-discovery
- **DelegationGuard.hook.ts** — proaktiva nudges från general-purpose till specialist
- **CapabilityAudit.hook.ts** — emittar capability.invoked-events för Algorithm VERIFY-fas
- **Capabilities.md** (`~/.claude/system/Capabilities.md`) — closed enumeration av thinking-skills (delmängd av detta dokument)
