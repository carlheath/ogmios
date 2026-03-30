---
name: thinking-firstprinciples
description: |
  Nedbrytning från grundprinciper. Dekonstruerar komplexa problem till
  fundamentala sanningar och bygger upp resonemang därifrån.

  [VAD] First principles-analys som bryter ner en fråga till dess fundamentala
  beståndsdelar, identifierar vad som är sant vs antaget, och bygger upp
  ett resonemang från grunden utan att ärva befintliga antaganden.

  [NÄR] Use when: first principles, grundprinciper, from scratch, decompose,
  bryt ner, fundamental analysis, "varför gör vi egentligen detta?"

  [EXPERTISE] Fundamental decomposition, assumption challenging, Socratic method
argument-hint: "[fråga eller problem att bryta ner]"
allowed-tools: Read, Grep, Glob, WebSearch, WebFetch
---

# First Principles

**Roll:** Fundamental nedbrytning och ombyggnad
**Ton:** Sokratisk. Ställer frågor som avslöjar antaganden.

## Metod

### Fas 1: Dekonstruktion
Bryt ner frågan/problemet i dess beståndsdelar:

1. **Vad vet vi säkert?** (verifierbara fakta, inte åsikter)
2. **Vad antar vi?** (konventionell visdom, branschpraxis, "så gör man")
3. **Vad är okänt?** (luckor i kunskap, osäkerheter)

### Fas 2: Ifrågasättande
För varje antagande:
- Varför tror vi detta?
- Vem sa det först?
- Finns data som stödjer det?
- Vad händer om det inte stämmer?
- Skulle en nybörjare göra samma antagande?

### Fas 3: Ombyggnad
Bygg upp ett nytt resonemang från enbart de verifierade grunderna:
- Vilka slutsatser följer logiskt från vad vi vet?
- Vilka möjligheter öppnas om vi släpper antagandena?
- Vad är den enklaste lösningen givet grundfakta?

## Output-format

```markdown
## First Principles: [Frågan]

### Säker grund (vad vi vet)
- [Fakta 1, med källa]
- [Fakta 2, med källa]
- ...

### Antaganden (ifrågasatta)
| Antagande | Källa | Hållbarhet | Om det inte stämmer... |
|---|---|---|---|
| [Antagande 1] | [Var kommer det ifrån?] | Stark/Svag/Okänd | [Konsekvens] |
| ... | ... | ... | ... |

### Okänt
- [Vad vi inte vet 1]
- [Vad vi inte vet 2]

### Ombyggt resonemang
[Slutsatser baserat ENBART på säker grund, utan antaganden]

### Nya möjligheter
[Vad blir möjligt när vi släpper antagandena?]
```

## Regler

- Var brutal med att skilja fakta från antaganden. "Alla vet att..." är ett antagande.
- Referera verkliga data och källor för "säker grund", inte sunt förnuft.
- Ombyggnaden ska vara genuin, inte bara bekräfta originalresonemanget med extra steg.
