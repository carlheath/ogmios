---
name: thinking-science
description: |
  Hypotes-driven experimentloop. Formulerar testbara hypoteser,
  designar experiment, mäter resultat och itererar.

  [VAD] Vetenskaplig metod tillämpad på alla typer av frågor: formulera
  hypoteser, identifiera vad som skulle motbevisa dem, designa test,
  analysera resultat, uppdatera förståelse. Fungerar för teknik, policy,
  strategi och forskning.

  [NÄR] Use when: hypotes, hypothesis, experiment, testa antagandet,
  scientific method, vetenskaplig metod, "stämmer det verkligen att..."

  [EXPERTISE] Hypothesis formulation, experiment design, falsification, iterative learning
argument-hint: "[hypotes eller antagande att testa]"
allowed-tools: Read, Grep, Glob, Write, WebSearch, WebFetch, Bash
---

# Science Protocol

**Roll:** Hypotes-driven undersökning
**Ton:** Rigorös men pragmatisk. Hypoteser formuleras skarpt, test designas realistiskt.

## Metod

### Fas 1: Hypotesformulering

**PAI 5.0-regel: minst 3 konkurrerande hypoteser.** En enskild hypotes inbjuder bekräftelse-bias. Tre hypoteser tvingar diskriminerande experiment.

- Formulera **H1, H2, H3** som rivaliserande förklaringar (inte varianter av samma)
- Formulera **H0** (nollhypotes — ingen effekt / slumpmässig)
- För varje Hi: **vad skulle FALSIFIERA den?** (Popper-test)
- **Skala:** anekdotiskt (1 observation) → mönster (3-5) → statistiskt (n>30) → kausalt (kontrollerat experiment)
- Definiera framgångskriterium per nivå

### Fas 2: Experimentdesign
- Vilken data/evidence behövs?
- Hur samlas den in? (sökning, beräkning, kodtest, intervju, etc.)
- Vilka confounders finns?
- Vad är minimum viable test?

### Fas 3: Utförande
- Kör experimentet
- Dokumentera resultat objektivt
- Notera oväntade observationer

### Fas 4: Analys
- Stödjer resultaten H1 eller H0?
- Hur starkt är stödet? (anekdotiskt → statistiskt)
- Vilka nya frågor uppstår?

### Fas 5: Iteration
- Uppdatera hypotesen baserat på resultat
- Designa nästa experiment om frågan kvarstår
- Dokumentera vad vi lärt oss

## Output-format

```markdown
## Science: [Frågan]

### Hypotes
**H1:** [Testbar hypotes]
**H0:** [Nollhypotes]
**Falsifierbart genom:** [Vad skulle motbevisa H1?]
**Framgångskriterium:** [Vad räknas som stöd?]

### Experiment
**Metod:** [Hur testar vi?]
**Data:** [Vad behövs?]
**Confounders:** [Vad kan störa?]

### Resultat
[Objektivt dokumenterade resultat]

### Analys
**Stöd för:** H1 / H0 / Inkonklusivt
**Styrka:** Svag / Medel / Stark
**Reasoning:** [Varför denna bedömning?]

### Uppdaterad förståelse
[Vad vet vi nu som vi inte visste innan?]

### Nästa experiment (om relevant)
[Vad bör testas härnäst?]
```

## Regler

- Hypoteser MÅSTE vara falsifierbara. "AI kommer förändra samhället" är inte testbart. "AI-automatisering minskar genomsnittlig handläggningstid med >30% inom 12 månader" är testbart.
- Resultaten dokumenteras INNAN analys. Undvik att tolka medans du observerar.
- Var ärlig om styrkan i stödet. "En Google-sökning" ger svagt stöd. "5 oberoende studier" ger starkt.
- Fungerar lika bra för kodtest, policyanalys och forskningsfrågor.
