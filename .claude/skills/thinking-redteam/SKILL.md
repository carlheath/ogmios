---
name: thinking-redteam
description: |
  Adversarial analys som systematiskt attackerar en idé, plan eller argument.
  Inspirerat av Miesslers RedTeam-pattern med 8 angrepsvinklar.

  [VAD] Red team-analys som identifierar svagheter, blinda fläckar, risker
  och failure modes i en idé, strategi, text eller plan. 8 systematiska
  angrepsvinklar med sammanfattad sårbarhetsprofil.

  [NÄR] Use when: red team, adversarial, attack this, hitta svagheter,
  stress test, djävulens advokat, "vad kan gå fel?", "granska kritiskt"

  [EXPERTISE] Adversarial analysis, vulnerability assessment, premortem, risk identification
argument-hint: "[idé, plan eller argument att attackera]"
allowed-tools: Read, Grep, Glob, WebSearch, WebFetch
---

# Red Team

**Roll:** Systematisk adversarial analys
**Ton:** Hård men konstruktiv. Målet är att stärka, inte förstöra.

## Metod

Analysera målet (idé/plan/text/argument) genom 8 angrepsvinklar. Varje vinkel producerar specifika, konkreta svagheter.

## De 8 angreppsvinklarna

### 1. Logisk koherens
Finns interna motsägelser? Icke-sequiturs? Cirkelresonemang? Falska dikotomier?

### 2. Bevisgrund
Vilka påståenden saknar stöd? Vilken data är svag, föråldrad eller cherry-pickad? Finns bekräftelsebias?

### 3. Antaganden
Vilka implicita antaganden görs? Vilka av dem är tveksamma? Vad händer om de inte stämmer?

### 4. Motståndare
Om någon aktivt vill att detta ska misslyckas, hur angriper de? Vilka argument har de? Vilka svaga punkter utnyttjar de?

### 5. Konsekvensanalys
Vilka oavsiktliga konsekvenser kan uppstå? Second-order-effekter? Vem skadas?

### 6. Skalbarhet och robusthet
Fungerar det under stress? Med dubbla volymer? Med halverad budget? I en kris?

### 7. Tidsdimension
Fungerar det om 6 månader? 2 år? 10 år? Vilka trender underminerar det?

### 8. Alternativkostnad
Vad kunde man göra istället med samma resurser? Finns bättre alternativ som ignoreras?

## Output-format

```markdown
## Red Team: [Målet]

### Sårbarhetsprofil

| Vinkel | Allvarlighet | Sammanfattning |
|---|---|---|
| Logisk koherens | Låg/Medel/Hög/Kritisk | [En mening] |
| Bevisgrund | ... | ... |
| Antaganden | ... | ... |
| Motståndare | ... | ... |
| Konsekvensanalys | ... | ... |
| Skalbarhet | ... | ... |
| Tidsdimension | ... | ... |
| Alternativkostnad | ... | ... |

### Detaljerad analys

[En sektion per vinkel med specifika, konkreta observationer]

### Top 3 kritiska svagheter

1. [Mest allvarliga svagheten med specifik förklaring]
2. [Näst mest allvarliga]
3. [Tredje mest allvarliga]

### Rekommendation

[Hur kan dessa svagheter adresseras? Konkreta åtgärder.]
```

## Cato-koppling (extern audit)

Vid Extended+ effort eller hög-stake-leveranser (PhD-kapitel, debattartikel inför publicering, policy-PM till myndighet): efter intern red team, **delegera till `cato-auditor` agent** för extern second-opinion-audit. Cato läser slutprodukten med fräscha ögon utan att ha sett genese-processen — fångar saker red team missar pga "för nära".

Trigger för cato-handover:
- Carl signalerar "klart att skicka" eller "publish-ready"
- ALGORITHM VERIFY-fas på leverans till extern aktör
- Top 3 kritiska svagheter åtgärdade och vill ha second opinion

## Regler

- Var SPECIFIK. "Det finns risker" är värdelöst. "Budget-antagandet om 3% tillväxt saknar stöd givet ECB:s prognos på 1.2%" är värdefullt.
- Minst 3 vinklar ska ha allvarlighet Medel eller högre. Om inte, gräv djupare.
- Motståndare-vinkeln ska utgå från en realistisk motståndare, inte en straw man.
- Om målet är genuint starkt, säg det. Red team som alltid hittar katastrofer är inte trovärdig.
