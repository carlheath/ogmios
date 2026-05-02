---
name: extrahera-visdom
description: |
  Content-adaptive wisdom-extraktion från text/podcast/video/artikel/paper.
  Detekterar wisdom-domäner i innehållet och bygger custom sektioner snarare
  än statiska headers. 5 depth levels från Instant (1 sektion) till
  Comprehensive (10-15 sektioner + themes).

  [VAD] Port of the Miessler ExtractWisdom. Spicy/contrarian takes obligatoriska.
  Voice följer användarens konversationsstil — bullets ska läsas som "tala om
  vad du just sett", inte press release. Output går i format Carls
  WISDOM.md + aforism-skill kan konsumera.

  [NÄR] Use when: extract wisdom, analysera podcast/video/artikel, key takeaways,
  vad är intressant i denna, distillera, summera intervju, "extrahera visdom från".
  INTE för: knowledge-archiving (use arkivera-till-valvet), atomära kort (use atomera).

  [SPRÅK] Svenska default. Output i user conversation tone.
argument-hint: "[URL eller fil-sökväg eller text]"
allowed-tools: Read, WebFetch, Bash, mcp__youtube-transcript__get_transcript, mcp__exa__crawling_exa
---

# Extrahera visdom

**Roll:** Content-adaptive wisdom-extraktion till user format.

## 5 depth levels

| Level | Sektioner | Användning |
|-------|-----------|------------|
| **Instant** | 1 (One-Sentence Takeaway) | Snabbt fånga huvudpoäng |
| **Fast** | 3 (Topp 3 + Takeaway + 2-min) | Vid quick-scan av artikel |
| **Basic** | 3 + takeaway-sektion | Standard för bloggposter |
| **Full** (default) | 5-12 dynamiska sektioner | Default depth för podd/video/paper |
| **Comprehensive** | 10-15+ + Themes & Connections | Bok eller längre verk |

## Dynamic sections

Bygger sektioner baserat på vad innehållet faktiskt är. Exempel:

- **Säkerhetstalk** → "Threat Model Insights" + "Defense Strategies"
- **Affärspodd** → "Contrarian Business Takes" + "Money Philosophy"
- **Demokratidiskussion** → "Maktanalyser" + "Praktiska Motstandsverktyg"
- **PhD-paper** → "Metodologisk insikt" + "Empiriska fynd" + "Implikationer"

## Mandatory output sektioner (alltid)

- **One-Sentence Takeaway** — den enda meningen någon ska minnas
- **Om du bara har 2 minuter** — top 3 punkter
- **Källor & Rabbit Holes** — refererad material + fördjupning

## Spicy/Contrarian takes

**Mandatory:** kontroversiella eller motströmsuttalanden ska INTE mjukas upp. The user values skarpa formuleringar. Om innehållet hade en spicy take, behåll den.

## Workflow

### 1. Identifiera content-typ

```bash
# YouTube via MCP
mcp__youtube-transcript__get_transcript URL

# Webartikel via Exa eller WebFetch
WebFetch URL

# Lokal fil
Read path/to/file.md
```

### 2. Skanna content för wisdom-domäner

Klassa: Är detta säkerhet/teknik/affärer/policy/akademiskt/personlig utveckling/historia/filosofi? Bygg sektioner därefter.

### 3. Extrahera per domain

Per dynamic section, hitta:
- Aforismer (citerbara meningar)
- Kärnpåståenden (teser med argument)
- Citat (direkt-citat med författare/källa)
- Anti-poänger (vad som motsägs/avvisas)

### 4. Output

Markdown-fil med dynamiska headers + mandatory-sections. The user chooses:
- Spara som-är till Cards/ via atomera (for user-authored text)
- Spara aforismer till TELOS WISDOM.md
- Spara aforismer till aforism-skill database (om citat från extern person)
- Skicka till arkivera-till-valvet om hela är värdefull

## User customization

**Ton i bullets:**
- Skriv som man pratar med en vän, inte som press release
- "Han säger att X" inte "The author argues that X"
- Specifika siffror/namn behålls
- Inga AI-filler-mönster ("notably", "key takeaway:")

**Källspråk:** matchar källan. Engelsk podd → engelska bullets, svensk artikel → svenska.

**Output-språk:** svenska default. English if explicitly requested.

## Exempel-användning

- "Extrahera visdom från denna Snyder-podd: [URL]"
- "Vad är intressant i Doctorow-essän jag länkade?"
- "Analysera denna SOU-utredning på Comprehensive-nivå"
- "Quick-scan av Galloway-blogginlägg"

## Versionshistorik

- 2026-05-01: Initial skill vid PAI 5.0-uppgradering Sektion 7A.A1.
