# Ogmios Capabilities — closed enumeration

Den **kanoniska listan** över thinking-capabilities som Algorithm-PLAN-fasen får välja från. Listan är en delmängd av AGENTS.md (alla agenter med skills+MCP-whitelist) — Capabilities.md är specifikt för **kvalitativt resonemang**.

**Princip från Miessler v6.3.0:** Att uppfinna en thinking-capability-namn på run-time som inte finns i listan är en **PHANTOM thinking capability** och räknas som CRITICAL FAILURE i Capability-Name Audit Gate.

**Versionsbump-regel:** Ny thinking-capability läggs till genom att redigera denna fil och bumpa Algorithm minor-version. Aldrig genom ad-hoc-invention.

## Kanoniska thinking-capabilities (Carls system)

| Skill | Status | Roll | Källa |
|-------|--------|------|-------|
| **thinking-firstprinciples** | aktiv | Sokratisk dekonstruktion + ombyggnad. Hard/soft/assumption-classification. | Berikad i Sektion 7A.A2 |
| **thinking-redteam** | aktiv | 8 angrepsvinklar adversarial analys. Optional cato-koppling vid Advanced+. | Sektion 7A.A3 |
| **thinking-rad** | aktiv | 4 rådgivare deliberation. Round-by-round-format. | Berikad i Sektion 7A.A5 |
| **thinking-hotmodell** | aktiv | 7 tidshorisonter + 5 hotdimensioner. World threat model svensk-anpassad. | Oförändrad |
| **thinking-science** | aktiv | Hypotes-driven loop. Min 3 hypoteser, falsifiability, mikro/meso/makro. | Berikad i Sektion 7A.A6 |
| **omvarld-struktur** | aktiv | Strukturerad omvärldsanalys. | Befintlig |
| **granska** | aktiv | Kritisk granskning av text/argument/kod. | Befintlig |
| **situationsanalys** | aktiv | 3-fas situations-orientering (Kartlägg/Grotta/Gör). | Befintlig |
| **systemtankande** | väntar | 5 workflows: Iceberg/CausalLoop/FindArchetype/FindLeverage/ConceptMap. | Skapas i Sektion 7A.A4 |
| **rotorsaksanalys** | väntar | 5 metoder: femfrågor/fiskben/postmortem/felfaltsträd/IS-IS-NOT. | Skapas i Sektion 7A.A7 |
| **extrahera-visdom** | väntar | Content-adaptive wisdom-extraktion, 5 depth levels. | Skapas i Sektion 7A.A1 |

**Aktiv = användbar idag. Väntar = ska byggas i Sektion 7A.**

## Capability count-regel

Algorithm PLAN-fasen väljer X capabilities baserat på effort-tier:

| Tier (Carl) | Tier (Miessler) | Thinking-floor (HARD) | Total min capabilities |
|-------------|------------------|------------------------|--------------------------|
| Standard | E1 | 0-1 | 1-2 |
| Extended | E2 | ≥2 | 3-5 |
| Advanced | E3 | ≥4 | 4-7 |
| Deep | E4 | ≥6 | 6-10 |
| Comprehensive | E5 | ≥8 | 8-15 |

**Hard-floor på thinking** = kan inte relaxeras via "show your math". Under-floor är verification failure.

## Capability-Name Audit Gate

Vid OBSERVE→THINK-fas-övergång (Sektion 1.4c, framtida implementation):
1. Läs valda capabilities från PRD/ISA `🏹 CAPABILITIES SELECTED`-block
2. För varje namn: matcha verbatim mot listan ovan
3. Om matchning saknas → **CRITICAL FAILURE.** Block till lista korrigeras.

## Distinktion: Capabilities ⊂ AGENTS.md

- **Capabilities.md** (denna fil) = thinking-skills för Algorithm PLAN-fas. Ren kvalitativ resonemangs-domän.
- **AGENTS.md** (Sektion 4) = alla agenter (research, coding, audit, image) med skill+MCP-whitelist per agent.

Capabilities.md är **delmängd** av agent-tools-utbudet. Inte konkurrerande dokument.

## Andra capability-typer (referens, ej thinking)

För komplett bild av Carls capability-utbud, se:

- **Skrift-skills:** carl-kronika, debatt, pm-policy, prompt-manus, presentation, talepunkter, some, technical-writing, svensk-skrift
- **Vault-skills:** arkivet-anteckning, arkivet-forvaltning, atomera, arkivera-till-valvet (kommer)
- **OSINT-skills:** person-osint, ekonomisk-osint, osint-natverk, geolocation
- **Forskning:** academic, academic-opponent, gioia-analysis, knowledge-management
- **Övriga:** design, devops, security, situationsanalys, ux

Dessa **kan listas som capabilities i PRD** men räknas inte mot thinking-floor. De bidrar till total capabilities-count.

## Versionshistorik

- **2026-05-01 v1.0:** Initial closed enumeration. 8 aktiva thinking-skills + 3 väntar (skapas i Sektion 7A). Capability ⊂ AGENTS gränsdragning klargjord.
