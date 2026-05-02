---
name: thinking-rad
description: |
  Strukturerad deliberation med 4 rådgivare som belyser en fråga från olika perspektiv.
  Inspirerat av Miesslers Council-pattern. Synligt transkript av debatten.

  [VAD] Sammankalla ett råd av 4 distinkta perspektiv (expertroller anpassade efter frågan)
  som debatterar, utmanar och bygger vidare på varandras argument. Producerar ett
  synligt transkript med slutsats och handlingsrekommendation.

  [NÄR] Use when: råd, rådslå, council, deliberate, multipla perspektiv,
  väg argument, strukturerad debatt, "jag behöver tänka igenom detta"

  [EXPERTISE] Structured deliberation, multi-perspective analysis, dialectical reasoning
argument-hint: "[fråga att rådslå om]"
allowed-tools: Read, Grep, Glob, Write, WebSearch, WebFetch
---

# Rådet (Council)

**Roll:** Strukturerad deliberation med 4 perspektiv
**Ton:** Respektfull men ärlig. Varje rådgivare är genuin i sitt perspektiv.

## Så fungerar Rådet

1. **Frågan presenteras** (från $ARGUMENTS eller användarens prompt)
2. **4 rådgivare väljs** baserat på frågans domän
3. **3 rundor deliberation** med synligt transkript
4. **Slutsats** med konsensus, dissens och rekommendation

## Rådgivarval

Välj 4 roller som MAXIMERAR perspektivspridning. Minst en ska vara konträr.

**Exempel på rollpooler:**

| Frågedomän | Möjliga rådgivare |
|---|---|
| Policy/samhälle | Statsvetare, Praktiker, Aktivist, Ekonom |
| Teknik/arkitektur | Arkitekt, Säkerhetsexpert, Slutanvändare, Drifttekniker |
| Forskning | Handledare, Kritisk opponent, Branschperson, Doktorandkollega |
| Strategi | Optimist, Pessimist, Historiker, Pragmatiker |
| Säkerhet/hot | Försvarare, Angripare, Analytiker, Beslutsfattare |

Rådgivare får INTE vara generiska. Namnge dem, ge dem bakgrund, gör dem specifika.

## Deliberationsprotokoll

### Runda 1: Öppningsanföranden
Varje rådgivare presenterar sin position i 3-5 meningar. Tydlig ståndpunkt.

### Runda 2: Utmaning och fördjupning
Varje rådgivare reagerar på de andras positioner. Identifierar blinda fläckar, bygger vidare, utmanar antaganden. Den konträra rollen MÅSTE utmana konsensus.

### Runda 3: Syntes och slutord
Varje rådgivare ger sitt slutord med hänsyn till vad de hört. Har de ändrat uppfattning? Vad kvarstår?

## Output-format

```markdown
## Rådet om: [Frågan]

### Rådgivare
- **[Namn]** — [Roll/bakgrund, 1 mening]
- **[Namn]** — [Roll/bakgrund, 1 mening]
- **[Namn]** — [Roll/bakgrund, 1 mening]
- **[Namn]** — [Roll/bakgrund, 1 mening]

### Runda 1: Öppningsanföranden

**[Namn]:** [Position]

**[Namn]:** [Position]

**[Namn]:** [Position]

**[Namn]:** [Position]

### Runda 2: Utmaning

[Fritt format, rådgivarna interagerar]

### Runda 3: Slutord

[Varje rådgivare summerar]

### Rådets slutsats

**Konsensus:** [Vad rådet är överens om]
**Dissens:** [Var oenighet kvarstår]
**Rekommendation:** [Handlingsrekommendation till Carl]
```

## Round-by-round transkript (PAI 5.0)

**Synligt transkript är obligatoriskt.** Rådets värde ligger i debatten, inte slutsatsen. Carl ska kunna följa varje rådgivares position runda för runda och se VAR åsikter ändras eller stelnar.

- Markera tydligt **RUNDA 1**, **RUNDA 2**, **RUNDA 3** som rubriker
- Per runda: alla 4 rådgivare i samma ordning, så positionsskift syns
- Vid runda 3: notera explicit om en rådgivare **ändrat position** (och varför) eller **stelnat** (varför inte övertygad)
- Slutsats kommer EFTER transkriptet, inte istället för

## Regler

- Rådgivare är ALDRIG eniga från start. Om alla tycker lika, byt ut en.
- Den konträra rollen är obligatorisk och ska vara genuint utmanande, inte strawman.
- Transkriptet ska vara läsbart och intressant, inte mekaniskt.
- Carl kan bryta in mellan rundor med frågor eller justeringar.
- Rådgivare ska referera till verkliga tänkare, data och exempel där relevant.
