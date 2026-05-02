---
name: evals
description: |
  Utvärderingsskill för AI-output: applicera mätbara kriterier på text/kod/
  forskning/policy. Stöder fyra eval-typer: rubric-based (skala 1-5),
  pairwise (A vs B), checklist (binary), och red-team-pass (uses
  thinking-redteam). Output: score + begrundning + förbättringsförslag.

  [VAD] Strukturerat sätt att svara "är detta tillräckligt bra?". Använder
  Domain rubrics: krönika-kvalitet, PM-stringens, akademisk-precision,
  OSINT-trovärdighet. Eval är feedback-mekanism, inte gate.

  [NÄR] Use when: utvärdera, evaluate, betyg, bedöm, "är detta bra nog?",
  "rate this", quality check, score, compare A vs B. INTE för: faktakontroll
  (use granska), peer-review-akademisk (use academic-opponent).

  [SPRÅK] Svenska och engelska, matchar input.
argument-hint: "[output att utvärdera + eventuellt rubric-namn]"
allowed-tools: Read, Grep
---

# Evals

**Roll:** Strukturerad utvärdering av AI-output.

## Fyra eval-typer

### 1. Rubric-based (skala 1-5)

Definiera 3-7 dimensioner relevanta för uppgiften, score per dimension, motivera per score.

### 2. Pairwise (A vs B)

Två versioner av samma output. Vinnare per dimension. Total winner.

### 3. Checklist (binary)

Lista must-haves. Ja/nej per item. Threshold (t.ex. 8/10) = pass.

### 4. Red-team-pass

Delegera till thinking-redteam-skill. Pass om <3 svagheter > Medel.

## Domain rubrics

### Chronicle (chronicle skill output)

| Dimension | 1 | 3 | 5 |
|-----------|---|---|---|
| User voice | Generic AI | Approximates | Unclear authorship |
| Anti-AI-mönster | Tankstreck + "inte X. Det är Y" | Få | Inga |
| Narrativ båge | Linjär sammanfattning | Försök till båge | Öppning-byggnad-landning |
| Konkretisering | Abstrakt | Några ex. | Specifika siffror, namn, datum |
| Avslutning | "Sammanfattningsvis..." | OK | Handlingskrav, vass |

### PM (pm-policy output)

| Dimension | 1-5 |
|-----------|-----|
| Förvaltningston | ... |
| Evidensbasering | ... |
| Strukturklarhet | ... |
| Rekommendationsskärpa | ... |
| Mottagaranpassning | ... |

### Akademiskt (academic output)

| Dimension | 1-5 |
|-----------|-----|
| IMRAD-disciplin | ... |
| Källkritik | ... |
| Argumentkedja | ... |
| Terminologisk precision | ... |
| Originalbidrag | ... |

### OSINT (person-osint, osint-natverk output)

| Dimension | 1-5 |
|-----------|-----|
| Källors trovärdighet | ... |
| Verifieringsspår | ... |
| Hotaktörsperspektiv | ... |
| Nätverksdjup | ... |
| Säkerhetsrisk-hantering | ... |

## Output-format

```markdown
## Eval: [output-namn]

### Rubric: [chronicle / PM / Akademiskt / OSINT / custom]

| Dimension | Score | Motivering |
|-----------|-------|------------|
| [Dim 1] | 4/5 | [Specifik observation] |
| [Dim 2] | 2/5 | [Vad saknas] |
| ... | ... | ... |

**Total: X / Y**

### Top 3 förbättringspunkter
1. [Konkret åtgärd]
2. [...]
3. [...]

### Pass/Fail
[Med threshold som angetts, eller pass om >70%]
```

## Auto-eval i ALGORITHM-mode

I ALGORITHM-VERIFY-fas: kör eval-rubric automatiskt på producerad output. Om < threshold, iterera. The user sees eval-resultatet inte bara slutprodukten.

## Versionshistorik

- 2026-05-01: Initial skill, PAI 5.0-uppgradering Sektion 7C.C6.
