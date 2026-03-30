# Workflow: Analysera intervjutranskript

## Förutsättningar

**Input krävs:**
- Intervjutranskript (valfritt format)
- Intervju-ID eller informantpseudonym

**Valfritt:**
- Projektnamn
- Intervjuguide (för kontextförståelse)
- Forskningsfråga

## Steg-för-steg-process

### STEG 1: Förberedelse och parsning

```
1.1 Läs hela transkriptet
1.2 Identifiera format:
    - [ ] Q:/A: eller I:/R:
    - [ ] Namngivna talare (Intervjuare/Informant)
    - [ ] Tidsstämplar
    - [ ] Numrerade frågor
    - [ ] Fri dialog (kräver tematisk segmentering)
1.3 Dela upp i segment (fråga-svar-par eller tematiska block)
1.4 Numrera segment (S1, S2, S3...)
```

### STEG 2: Segment-för-segment-analys

För varje segment, dokumentera:

```markdown
### Segment [N]

**Fråga/Prompt:**
[Exakt fråga eller "Tematiskt block: [beskrivning]" vid fri dialog]

**Svarssammanfattning:**
[2-3 meningar som fångar kärnan, behåll nyanser]

**Nyckelcitat:**

> "[Exakt citat 1]"
> — **[CXX]** | Segment N | Preliminärt tema: X | [Källposition]

> "[Exakt citat 2]"
> — **[CXX]** | Segment N | Preliminärt tema: Y | [Källposition]

**1st-order koder (informantens språk):**
- [informantterm 1]
- [informantterm 2]
- [informantterm 3]

**Preliminär 2nd-order tolkning:**
[Vad kan detta betyda konceptuellt? Tentativ teoretisk reflektion.]

**Analytiska anteckningar:**
[Observationer, frågor, kopplingar till andra segment]
```

### STEG 3: Citatindexering

Skapa löpande citatnumrering:
- C01, C02, C03... (globalt för hela intervjun)
- Varje citat får metadata direkt vid extraktion

**Citatkriterier:**
- Minst 1, max ~5 citat per segment
- Välj citat som:
  - Fångar kärnan i informantens uttryck
  - Är tillräckligt självständiga för rapportanvändning
  - Representerar unika perspektiv/uttryck
  - Har analytiskt intressant formulering

### STEG 4: 1st-order → 2nd-order kodning

Efter alla segment är analyserade:

```
4.1 Lista alla 1st-order koder
4.2 Sök likheter och mönster
4.3 Gruppera till 2nd-order teman (forskarens språk)
4.4 Namnge teman med teoretiskt meningsfulla termer
```

**Exempel:**
```
1st-order koder:              →  2nd-order tema:
- "släppa kontrollen"
- "våga lita på andra"         →  "Kontrollöverlåtelse"
- "inte detaljstyra"

- "vet inte vem vi är längre"
- "förvirring om riktning"     →  "Identitetsambiguitet"
- "vad står vi för egentligen"
```

### STEG 5: 2nd-order → Aggregerade dimensioner

```
5.1 Granska alla 2nd-order teman
5.2 Identifiera övergripande mönster/kategorier
5.3 Formulera aggregerade dimensioner
5.4 Verifiera att varje tema passar under en dimension
```

### STEG 6: Bygg datastruktur

Skapa visuell representation:

```
┌────────────────────────┐    ┌──────────────────┐    ┌─────────────────────┐
│    1ST-ORDER           │    │   2ND-ORDER      │    │    AGGREGERADE      │
│    KONCEPT             │    │   TEMAN          │    │    DIMENSIONER      │
├────────────────────────┤    ├──────────────────┤    ├─────────────────────┤
│ • släppa kontrollen    │───→│                  │    │                     │
│ • lita på andra        │    │ Kontrollöver-    │───→│                     │
│ • inte detaljstyra     │    │ låtelse          │    │   LEDARSKAPS-       │
├────────────────────────┤    ├──────────────────┤    │   TRANSITION        │
│ • ny roll              │───→│                  │    │                     │
│ • omdefinierad uppgift │    │ Rollförändring   │───→│                     │
└────────────────────────┘    └──────────────────┘    └─────────────────────┘
```

### STEG 7: Kompilera citatregister

Skapa tre vyer:

1. **Kronologisk lista** (efter segment)
2. **Per 2nd-order tema**
3. **Per aggregerad dimension**

### STEG 8: Generera output-fil

```
8.1 Använd mall: templates/analysis-output.md
8.2 Fyll i alla sektioner
8.3 Generera YAML-frontmatter med metadata
8.4 Spara till:
    <YOUR_OUTPUT_DIRECTORY>/

    Filnamn: YYYY-MM-DD_gioia_[intervju-id].md
```

## Kvalitetskontroll

Innan output genereras, verifiera:

- [ ] Alla segment har minst en 1st-order kod
- [ ] Alla citat har unikt ID och fullständig metadata
- [ ] 2nd-order teman är teoretiskt (inte deskriptivt) formulerade
- [ ] Datastrukturen är komplett och logisk
- [ ] Citatregistret är konsekvent

## Tidsuppskattning

| Transkriptlängd | Ungefärlig tid |
|-----------------|----------------|
| < 30 min intervju | ~15-20 min analys |
| 30-60 min intervju | ~25-40 min analys |
| > 60 min intervju | ~45-60 min analys |

## Vanliga utmaningar

### Problem: Svårt att identifiera segment i fri dialog
**Lösning:** Segmentera efter tematiska skiften, även utan explicita frågor

### Problem: För många 1st-order koder
**Lösning:** Normal i tidigt skede. Konsolidera liknande under steg 4.

### Problem: 2nd-order teman blir för deskriptiva
**Lösning:** Fråga "Vad är den teoretiska innebörden?" inte bara "Vad handlar det om?"

### Problem: Citat för korta/dekontextualiserade
**Lösning:** Inkludera tillräckligt för att citatet ska vara begripligt självständigt
