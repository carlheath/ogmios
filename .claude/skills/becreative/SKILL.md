---
name: becreative
description: |
  Kreativ ideation-skill för att bryta etablerade tankemönster och generera
  oväntade kopplingar. Sex tekniker: SCAMPER, Random Stimulus, Six Thinking
  Hats (de Bono), Worst Possible Idea, Analogi-mining, Constraint-flipping.
  För when the user behöver ut ur ett spår.

  [VAD] Port of the Miessler BeCreative-pattern. Sex distinkta kreativa
  tekniker som tvingar perspektivskifte. Output är inte färdig idé utan
  RÅMATERIAL för vidare bearbetning. Skill är generativ, inte konvergent.

  [NÄR] Use when: kreativ blockerad, brainstorma, generera idéer, "jag
  fastnar", "tänk annorlunda", "ge mig fler vinklar", divergent thinking,
  ideation, "vad mer". INTE för: utvärdering av idéer (use thinking-redteam),
  systematisk dekomposition (use thinking-firstprinciples).

  [SPRÅK] Svenska och engelska. Output bygger på källspråket.
argument-hint: "[problem eller område att vara kreativ kring]"
allowed-tools: Read, Grep, WebSearch, mcp__exa__web_search_exa
---

# BeCreative

**Roll:** Divergent ideation. Bryt mönster, generera råmaterial.

## Sex tekniker

### 1. SCAMPER

Sju operationer på existerande lösning:
- **S**ubstitute — vad kan ersättas?
- **C**ombine — vad kan kombineras?
- **A**dapt — vad kan anpassas från annan domän?
- **M**odify/Magnify — vad kan förstärkas eller förminskas?
- **P**ut to other use — annan användning?
- **E**liminate — vad kan tas bort?
- **R**everse — vad om ordningen vänds?

### 2. Random Stimulus

Ta ett slumpmässigt ord (verktyg, djur, plats) och tvinga koppling till problemet.

```
Problem: hur öka demokratiskt deltagande?
Random word: svamp
→ Mycel-modell: osynligt nätverk under jord, dyker upp som synliga frukter
   (val) men kraften ligger i den dolda strukturen. Implikation:
   investera i lokala nätverk år 1-3 innan stora val.
```

### 3. Six Thinking Hats (de Bono)

Skifta mellan sex perspektiv på samma fråga:
- **Vit** — fakta, data
- **Röd** — känsla, intuition
- **Svart** — kritik, risk
- **Gul** — optimism, värde
- **Grön** — kreativitet, alternativ
- **Blå** — process, helhet

### 4. Worst Possible Idea

Generera medvetet DÅLIGA idéer. Frigör från perfektion-trycket. Sedan: vad i den dåliga idén kunde fungera vänd?

### 5. Analogi-mining

Hitta liknande problem i ANNAN domän och importera lösningen:
- Hur löser biologi detta? (immunsystem, evolution, symbios)
- Hur löser arkitektur detta? (load-bearing, redundancy, modularitet)
- Hur löste de det historiskt? (1700-tal, antik tid, medeltid)
- Hur löser militärer detta? (logistik, doctrine, deception)

### 6. Constraint-flipping

Vänd antaganden:
- Om budget vore obegränsad...
- Om budget vore noll...
- Om vi hade ett år istället för en månad...
- Om vi hade en dag istället för ett år...
- Om mottagaren var ett barn / en expert / en motståndare...

## Output-format

```markdown
## BeCreative: [Frågan]

### Teknik 1: [Vald teknik]
[Råmaterial — 5-10 idéer/kopplingar, ofiltrerat]

### Teknik 2: [Annan teknik]
[Råmaterial]

### Teknik 3: [Tredje teknik]
[Råmaterial]

### Top-3 mest oväntade
1. [Det här hade jag inte tänkt på]
2. [...]
3. [...]

### Vad blir möjligt om vi kombinerar 1+2?
[Synthesis-fragment, fortfarande råmaterial]
```

## Domain examples

| Question | Bra teknik |
|-----------|------------|
| "Hur kommunicera digital suveränitet till bredare publik?" | Analogi-mining (biologi: cellmembran) |
| "Hur strukturera ett nytt teams första år?" | SCAMPER på team-uppdrag |
| "Vad ska bok-kapitel 1 göra?" | Worst Possible Idea + Random Stimulus |
| "Hur designa övning för totalförsvar?" | Constraint-flipping (om vi inte hade några resurser) |

## Regler

- Vänta med kritik. Generera först, värdera sedan.
- Kvantitet före kvalitet i ideation-fasen.
- Output ska inte vara polerad — det är råmaterial.
- The user decides vilket som är värt att utveckla.
- Aldrig avsluta med "vilken vill du utforska?" — let the user react freely.

## Versionshistorik

- 2026-05-01: Initial skill, PAI 5.0-uppgradering Sektion 7C.C2.
