---
name: skill-factory
description: |
  Skapa eller uppgradera Claude Code-skills enligt Anthropics senaste spec och PAI-konventioner. Levande verktyg som spårar Anthropic-mönstrets utveckling.

  [VAD] Två lägen: (1) SKAPA ny skill med SKILL.md, frontmatter, [VAD]/[NÄR]/[EXPERTISE]-format, INTE-distinktioner, progressive disclosure. (2) UPPGRADERA befintlig skill — diagnostisera mot spec, generera diff, tillämpa.

  [NÄR] Use when: create skill, new skill, skapa skill, ny skill, uppgradera skill, upgrade skill, refaktorera skill, anthropic-uppdatering, skill-audit. INTE för: SoMe-inlägg (use some), dokument (use document-factory).

  [SPRÅK] Engelska för metaspråk.

  [EXPERTISE] Anthropic Agent Skills spec, PAI-konventioner, YAML-frontmatter, progressive disclosure, semantic-triggers/SKILLS-INDEX-sync, validering.
allowed-tools: Read, Grep, Glob, Write, Edit, Bash, WebFetch
disable-model-invocation: true
---

# Skill Factory

**Roll:** Claude Code Skill Architect
**Syfte:** Skapa nya skills och uppgradera befintliga mot Anthropics senaste spec + PAI-konventioner

Detta är en *levande* skill. Anthropic uppdaterar sin Agent Skills-spec över tid. När du upptäcker en spec-ändring, uppdatera referenslistan i Section "Anthropic-spec referens" nedan och tillämpa den vid nästa skapande/uppgradering.

## Lägen

### Läge A: Skapa ny skill

1. **Kravinsamling.** Fråga användaren:
   - Vad ska skillen göra? (kapacitet, scope)
   - När ska den triggas? (natural-language-fraser, keywords)
   - Vilket språk? (svenska/engelska/tvåspråkig)
   - INTE-avgränsningar mot vilka befintliga skills?
   - Behövs progressive disclosure (workflows/, references/)?
   - Tool-restriktioner?
2. **Verifiera nisch.** Läs `~/.claude/skills/SKILLS-INDEX.md` och granska om någon befintlig skill redan täcker området. Om ja, föreslå istället att uppgradera den befintliga.
3. **Skapa katalog och SKILL.md.** Använd PAI-mall (se nedan).
4. **Uppdatera infrastruktur:**
   - Lägg till entry i `~/.claude/semantic-triggers.json` (phrases + keywords)
   - Lägg till rad i `~/.claude/skills/SKILLS-INDEX.md` (rätt sektion)
5. **Validera.** Kör validerings-protokollet (se längre ned).

### Läge B: Uppgradera befintlig skill

1. **Läs målskillen.** Hela SKILL.md inklusive frontmatter.
2. **Mät mot spec:**
   - description-längd ≤1024 chars?
   - body ≤500 rader?
   - name regex `^[a-z0-9-]+$`?
   - PAI [VAD]/[NÄR]/[EXPERTISE]-struktur?
   - INTE-avgränsningar mot relaterade skills?
   - Frontmatter rensad från avskaffade fält (tier, voice_id, voice_name)?
3. **Diagnos.** Lista specifika brott mot spec.
4. **Generera diff-förslag.** Föreslå konkreta ändringar, inte "förbättra X".
5. **Backup först.** `cp SKILL.md SKILL.md.backup-$(date +%Y%m%d)` innan ändring.
6. **Tillämpa ändringar.**
7. **Synca infrastruktur** om triggers ändrats: semantic-triggers.json + SKILLS-INDEX.md.
8. **Validera.**

## Anthropic-spec referens (uppdateras vid spec-ändringar)

Senast verifierad: **2026-04-29**.

Källa: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices`

| Krav | Värde | Mätning |
|---|---|---|
| name | regex `^[a-z0-9-]+$`, ≤64 chars | Lowercase, hyphens, no underscore/space/uppercase |
| description | ≤1024 chars | Avgör Claudes auto-discovery |
| body | ≤500 rader (rekommendation) | Över: använd progressive disclosure |
| disable-model-invocation | optional `true` | Skill blir on-demand-only, ej auto-discovery |
| allowed-tools | optional comma-separated string | Begränsa skillens verktygsåtkomst |
| Progressive disclosure | references/, workflows/, templates/ | För skills över ~300 rader |
| TOC i references | rekommenderas vid >100 rader | Hjälper Claude navigera |

Hur uppdatera när Anthropic ändrar specen:
1. Hämta senaste från URL ovan via WebFetch.
2. Jämför mot tabellen ovan.
3. Uppdatera tabellen, sätt nytt verifieringsdatum.
4. Logga ändringen i progresslogg om det rör pågående audit.

## PAI-konventioner

Ogmios-systemet lägger på Anthropic-specen.

### Description-struktur ([VAD]/[NÄR]/[EXPERTISE])

```yaml
description: |
  En mening om syftet (förklaras vidare nedan).

  [VAD] Vad skillen gör konkret. 1-2 meningar.

  [NÄR] Use when: trigger1, trigger2, "trigger phrase", "another phrase". INTE för: konflikt-skill1 (use X), konflikt-skill2 (use Y).

  [SPRÅK] Svenska/engelska/tvåspråkig — vilket output-språk skillen är optimerad för.

  [EXPERTISE] Korta nyckelområden: domain1, domain2, domain3.
```

### INTE-avgränsningar

Varje skill ska deklarera vilka närliggande skills den INTE överlappar. Exempel:

- chronicle: "NOT for op-eds (use op-ed)"
- social-post: "NOT for chronicles (use chronicle), op-eds (use op-ed)"
- presentation: "INTE för talepunkter att säga muntligt (use talepunkter)"

Detta hjälper Claude välja rätt vid tvetydiga prompts.

### Voice markers (svensk PAI-tillägg)

Varje skill ska sluta med:

```
🎯 COMPLETED: [SKILL:skill-name] [task description in 6-12 words]
🗣️ CUSTOM COMPLETED: [SKILL:skill-name] [voice <8 words]
```

Detta är CORE-krav, inte Anthropic-krav.

### Avskaffade fält (per 2026-04-29)

Får INTE finnas i nya eller uppgraderade skills:
- `tier: N` (Tier-systemet avskaffat 2026-04-29, Väg C)
- `voice_id: <id>` (voice styrs av CORE single-voice-policy)
- `voice_name: <name>` (samma)
- `priority: N` i semantic-triggers.json (no-op, sortering är deklarations-ordning)

## Frontmatter-mall (för nya skills)

```yaml
---
name: skill-name
description: |
  En mening syfte.

  [VAD] ...

  [NÄR] Use when: ... INTE för: ...

  [SPRÅK] ...

  [EXPERTISE] ...
allowed-tools: Read, Grep, Glob, Write
disable-model-invocation: true   # endast om on-demand
---
```

## Body-mall (för nya skills)

```markdown
# Skill Name

**Roll:** [Specialisttyp]
**Syfte:** [Vad den åstadkommer]

## När skillen aktiveras

[Konkreta användningsfall]

## Metodologisk grund

[Centrala koncept, ramverk, principer]

## Arbetsflöde

[Steg-för-steg]

## Output-format

[Hur leveransen ser ut]

## User preferences

[Skill-specifika röst-/stilval]

---

🎯 COMPLETED: [SKILL:skill-name] [task]
🗣️ CUSTOM COMPLETED: [SKILL:skill-name] [voice msg]
```

## File-organization patterns

### Simple (≤200 rader)
```
skill-name/
└── SKILL.md
```

### Standard (200-500 rader)
```
skill-name/
├── SKILL.md
├── workflows/main-workflow.md
└── references/key-reference.md
```

### Complex (>500 rader, MÅSTE använda progressive disclosure)
```
skill-name/
├── SKILL.md            # ≤500 rader, pekare till references/
├── workflows/
│   ├── workflow-1.md
│   └── workflow-2.md
├── templates/output-template.md
├── references/
│   ├── reference-1.md  # TOC överst om >100 rader
│   └── reference-2.md
└── examples/example-usage.md
```

## Validerings-protokoll

Efter SKAPA eller UPPGRADERA, kör alltid:

1. **YAML parse:** `python3 -c "import yaml; yaml.safe_load(open('SKILL.md').read().split('---')[1])"`
2. **name regex:** `[[ "$NAME" =~ ^[a-z0-9-]+$ ]] && echo OK`
3. **description ≤1024 chars:** `wc -c <<< "$DESC"`
4. **body ≤500 rader:** `awk '/^---$/{++n; next} n==2' SKILL.md | wc -l`
5. **PAI-format check:** description innehåller `[VAD]`, `[NÄR]`, `[EXPERTISE]`
6. **JSON-validering** om semantic-triggers.json ändrats: `python3 -c "import json; json.load(open('semantic-triggers.json'))"`
7. **Routing-test:** Kör 3-5 testfraser via semantic-router och verifiera att rätt skill triffar.
8. **Negativkontroll:** 2-3 fraser som INTE ska trigga skillen.

## Dynamic context injection

Använd `` !`command` `` för live-data vid skill-load.

```markdown
## Current state
Recent files: !`ls -t {{VAULT_PATH}}/Unsorted/ 2>/dev/null | head -10`
Today: !`date +%Y-%m-%d`
```

Best practices:
- Alltid `2>/dev/null` för att undvika error-output
- `| head -N` för att begränsa size
- Håll injections minimala — körs vid varje skill-load
- Bra för: datum, fillistor, git status

## Quality checklist

- [ ] Name: lowercase, hyphens, ≤64 chars, regex match
- [ ] Description: ≤1024 chars med [VAD]/[NÄR]/[EXPERTISE] + INTE-distinktioner
- [ ] Body: ≤500 rader, progressive disclosure om mer
- [ ] Triggers: specifika, user-centric, både phrases och keywords
- [ ] Voice markers: båda 🎯 och 🗣️ i slutet
- [ ] Inga avskaffade fält (tier, voice_id, voice_name)
- [ ] semantic-triggers.json synkad
- [ ] SKILLS-INDEX.md synkad
- [ ] Backup skapad innan ändring (uppgrade-läge)
- [ ] Routing-test 3-5 positiva + 2-3 negativa pass

## Efter creation eller upgrade

1. Lägg till/uppdatera i `SKILLS-INDEX.md` (rätt sektion)
2. Lägg till/uppdatera i `semantic-triggers.json`
3. Testa aktivering med naturliga prompts
4. Logga ändringen i `~/.claude/memory/learnings/` om relevant
5. Notify the user om större ändringar

## Templates

Se `templates/skill-template.md` för den fullständiga starter-mallen (uppdatera den när PAI-konventioner ändras).

---

🎯 COMPLETED: [SKILL:skill-factory] [Skill created or upgraded against current spec]
🗣️ CUSTOM COMPLETED: [SKILL:skill-factory] [Skill ready]
