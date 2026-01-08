# Mall: Gioia-analysdokumentation

Kopiera denna mall och fyll i för varje intervju.

---

```markdown
---
type: gioia-analysis
source: "[originalfilnamn.ext]"
informant: "[intervju-id eller pseudonym]"
date_interview: YYYY-MM-DD
date_analyzed: YYYY-MM-DD
project: "[projektnamn]"
research_question: "[övergripande forskningsfråga]"
duration_minutes: [längd]
status: draft
tags: [gioia, intervjuanalys, kvalitativ, [projekt-tagg]]
quote_count: [antal]
segment_count: [antal]
dimensions:
  - "[dimension 1]"
  - "[dimension 2]"
---

# Gioia-analys: [Intervju-ID]

## 1. Intervjuöversikt

| Fält | Värde |
|------|-------|
| **Informant** | [ID/pseudonym] |
| **Datum för intervju** | [YYYY-MM-DD] |
| **Längd** | [X min] |
| **Källa** | [filnamn] |
| **Format** | [Q/A, tidsstämplat, fri dialog, etc.] |
| **Antal segment** | [N] |
| **Antal citat extraherade** | [N] |
| **Analyserad av** | [namn] |
| **Analysdatum** | [YYYY-MM-DD] |

### Kontextuell bakgrund
[Kort beskrivning av informantens roll, organisation, relevant bakgrund för analysen]

---

## 2. Segment-för-segment-analys

### Segment 1

**Fråga/Prompt:**
> [Exakt fråga från intervjuare, eller "Tematiskt block: [beskrivning]"]

**Svarssammanfattning:**
[2-3 meningar som fångar kärnan]

**Nyckelcitat:**

> "[Exakt citat med tillräcklig kontext]"
>
> — **[C01]** | Segment 1 | Tema: [preliminärt tema] | [rad/tidsstämpel]

> "[Eventuellt ytterligare citat]"
>
> — **[C02]** | Segment 1 | Tema: [preliminärt tema] | [rad/tidsstämpel]

**1st-order koder:**
- `[informantterm 1]`
- `[informantterm 2]`

**Preliminär 2nd-order tolkning:**
[Teoretisk reflektion]

**Analytiska anteckningar:**
[Observationer, frågor]

---

### Segment 2

**Fråga/Prompt:**
> [...]

**Svarssammanfattning:**
[...]

**Nyckelcitat:**

> "[...]"
>
> — **[C03]** | Segment 2 | Tema: [...] | [...]

**1st-order koder:**
- `[...]`

**Preliminär 2nd-order tolkning:**
[...]

---

[Fortsätt för alla segment...]

---

## 3. Datastruktur

### 3.1 Tabellformat

| 1st-order koncept | 2nd-order tema | Aggregerad dimension |
|-------------------|----------------|----------------------|
| [informantterm] | [forskarterm] | [teoretisk kategori] |
| [informantterm] | [forskarterm] | [teoretisk kategori] |
| [informantterm] | [forskarterm] | [teoretisk kategori] |

### 3.2 Visuell datastruktur

```
┌─────────────────────────────┐
│      1ST-ORDER KONCEPT      │
├─────────────────────────────┤
│ • [koncept 1]               │
│ • [koncept 2]               │──────┐
│ • [koncept 3]               │      │    ┌────────────────────┐
├─────────────────────────────┤      ├───→│  2ND-ORDER TEMA    │
│ • [koncept 4]               │      │    │  [Temanamn A]      │───┐
│ • [koncept 5]               │──────┘    └────────────────────┘   │
├─────────────────────────────┤                                    │  ┌──────────────────┐
│ • [koncept 6]               │           ┌────────────────────┐   ├─→│   AGGREGERAD     │
│ • [koncept 7]               │──────────→│  2ND-ORDER TEMA    │───┤  │   DIMENSION      │
│ • [koncept 8]               │           │  [Temanamn B]      │   │  │  [Dimension 1]   │
└─────────────────────────────┘           └────────────────────┘   │  └──────────────────┘
                                                                   │
┌─────────────────────────────┐           ┌────────────────────┐   │
│ • [koncept 9]               │           │  2ND-ORDER TEMA    │   │
│ • [koncept 10]              │──────────→│  [Temanamn C]      │───┘
└─────────────────────────────┘           └────────────────────┘
```

---

## 4. Citatregister

### 4.1 Komplett citatlista (kronologisk)

| ID | Citat (förkortat) | Segment | 1st-order | 2nd-order | Dimension | Källa |
|----|-------------------|---------|-----------|-----------|-----------|-------|
| C01 | "[första 50 tecken...]" | S1 | [kod] | [tema] | [dim] | rad X |
| C02 | "[första 50 tecken...]" | S1 | [kod] | [tema] | [dim] | rad Y |
| C03 | "[första 50 tecken...]" | S2 | [kod] | [tema] | [dim] | rad Z |
| ... | | | | | | |

### 4.2 Citat per aggregerad dimension

#### Dimension: [Dimension 1]

> "[Fullständigt citat]"
>
> — **[C01]** | Kontext: [fråga/situation som föranledde]

> "[Fullständigt citat]"
>
> — **[C05]** | Kontext: [fråga/situation]

#### Dimension: [Dimension 2]

> "[Fullständigt citat]"
>
> — **[C03]** | Kontext: [fråga/situation]

### 4.3 Citat per 2nd-order tema

#### Tema: [Temanamn A]

| ID | Citat | Kontext |
|----|-------|---------|
| C01 | "[citat]" | [kort beskrivning av kontext] |
| C02 | "[citat]" | [kort beskrivning av kontext] |

#### Tema: [Temanamn B]

| ID | Citat | Kontext |
|----|-------|---------|
| C03 | "[citat]" | [kort beskrivning av kontext] |

---

## 5. Export-ready citat

### 5.1 Akademiskt format

För användning i akademisk text med fullständig referens:

**[C01]:**
```
Som en informant uttryckte det: "[fullständigt citat]" (Intervju [ID], [datum]).
```

**[C02]:**
```
"[Fullständigt citat]" beskriver en [mellanchef/chef/medarbetare] hur
[kort kontext] (Intervju [ID], [datum]).
```

### 5.2 Presentationsformat

För slides eller kortare format:

**[C01]:** `"[Kortversion av citat]" — [Roll], [Organisation/Kontext]`

**[C02]:** `"[Kortversion]" — [Roll]`

---

## 6. Analytiska anteckningar

### 6.1 Framväxande mönster
- [Observation 1]
- [Observation 2]

### 6.2 Motsägelser eller spänningar
- [Notering om motsägelse]

### 6.3 Kopplingar till andra intervjuer
- [Om applicerbart: koppling till INT02 kring tema X]

### 6.4 Uppföljningsfrågor
- [ ] [Fråga att ställa i kommande intervjuer]
- [ ] [Aspekt att utforska vidare]

### 6.5 Teoretiska kopplingar
- [Möjlig koppling till teori X]
- [Resonans med koncept Y]

---

## 7. Metodologisk transparens

### 7.1 Kodningsbeslut
[Dokumentera viktiga beslut tagna under kodningen]
- Beslut: [beskrivning]
- Motivering: [varför]

### 7.2 Osäkerheter
[Aspekter där tolkningen är tentativ]
- [Osäkerhet 1]

### 7.3 Revidering
| Datum | Ändring | Motivering |
|-------|---------|------------|
| | | |

---

## 8. Status och nästa steg

- [x] Initial kodning genomförd
- [ ] 2nd-order teman validerade
- [ ] Cross-case jämförelse påbörjad
- [ ] Citat utvalt för rapport

**Nästa steg:** [Vad behöver göras härnäst med denna analys]

---

*Genererad: [datum] | Skill: gioia-analysis*
```
