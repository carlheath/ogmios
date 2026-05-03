#!/usr/bin/env bun
// Engångsutvärdering av effortLevel: high → medium 2026-04-30.
// Kör 2026-05-07 09:00 via com.ogmios.effortleveleval.plist.
// Läser ratings.jsonl + low-ratings/, skriver rapport till WORK/.

import { readFileSync, readdirSync, existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const HOME = process.env.HOME || process.env.USERPROFILE || '';
const LEARNINGS = `${HOME}/.claude/memory/learnings`;
const RATINGS = `${LEARNINGS}/ratings.jsonl`;
const SIGNALS = `${LEARNINGS}/signals.jsonl`;
const LOW_RATINGS = `${LEARNINGS}/low-ratings`;
const WORK = `${HOME}/.claude/memory/WORK`;
const REPORT = `${WORK}/effortlevel-evaluation-20260507.md`;

const CHANGE_DATE = new Date('2026-04-30T00:00:00Z');
const HIGH_WINDOW_START = new Date('2026-04-23T00:00:00Z'); // 7d innan ändring

type RatingEntry = { timestamp?: string; rating?: number; comment?: string };
type SignalEntry = { timestamp?: string; sentiment?: string; rating?: number };

function readJsonl<T>(path: string): T[] {
  if (!existsSync(path)) return [];
  const lines = readFileSync(path, 'utf8').split('\n').filter((l) => l.trim());
  const out: T[] = [];
  for (const line of lines) {
    try {
      out.push(JSON.parse(line) as T);
    } catch {
      // skip bad lines
    }
  }
  return out;
}

function mean(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function fmt(n: number | null): string {
  if (n === null) return 'n/a';
  return n.toFixed(2);
}

function countLowRatingsSince(dir: string, since: Date): number {
  if (!existsSync(dir)) return 0;
  let count = 0;
  // struktur: low-ratings/YYYY-MM/*.md
  for (const month of readdirSync(dir)) {
    const monthPath = join(dir, month);
    if (!statSync(monthPath).isDirectory()) continue;
    for (const file of readdirSync(monthPath)) {
      const fp = join(monthPath, file);
      const mtime = statSync(fp).mtime;
      if (mtime >= since) count++;
    }
  }
  return count;
}

const ratings = readJsonl<RatingEntry>(RATINGS);
const mediumRatings = ratings
  .filter((r) => r.rating != null && r.timestamp && new Date(r.timestamp) >= CHANGE_DATE)
  .map((r) => r.rating as number);
const highRatings = ratings
  .filter((r) => {
    if (r.rating == null || !r.timestamp) return false;
    const t = new Date(r.timestamp);
    return t >= HIGH_WINDOW_START && t < CHANGE_DATE;
  })
  .map((r) => r.rating as number);

// Fallback om ratings.jsonl är tom under high-perioden — försök hitta rating i signals.jsonl
const signals = readJsonl<SignalEntry>(SIGNALS);
const highSignals = signals
  .filter((s) => {
    if (s.rating == null || !s.timestamp) return false;
    const t = new Date(s.timestamp);
    return t >= HIGH_WINDOW_START && t < CHANGE_DATE;
  })
  .map((s) => s.rating as number);

const mediumMean = mean(mediumRatings);
const highMean = mean(highRatings) ?? mean(highSignals);
const lowCount = countLowRatingsSince(LOW_RATINGS, CHANGE_DATE);

let recommendation: string;
let rationale: string;

if (mediumMean === null || mediumRatings.length < 3) {
  recommendation = 'INCONCLUSIVE — för lite data';
  rationale = `Endast ${mediumRatings.length} ratings under medium-perioden. Behöver minst 3 för meningsfullt snitt. Rekommendation: förläng mätperioden ytterligare 7 dagar.`;
} else if (highMean === null) {
  recommendation = 'INCONCLUSIVE — saknar baseline';
  rationale = `${mediumRatings.length} medium-ratings (snitt ${fmt(mediumMean)}) men ingen high-baseline finns i ratings.jsonl eller signals.jsonl. Rekommendation: behåll medium tills baseline kan etableras.`;
} else {
  const delta = mediumMean - highMean;
  if (delta < -1.0 || lowCount >= 3) {
    recommendation = 'RULLA TILLBAKA till high';
    rationale = `Kvalitetsförsämring: medium-snitt ${fmt(mediumMean)} vs high-snitt ${fmt(highMean)} (delta ${fmt(delta)}). ${lowCount} låga ratings registrerade under medium-perioden. Föreslå manuell ändring av effortLevel tillbaka till "high".`;
  } else if (delta >= -0.5) {
    recommendation = 'BEHÅLL medium';
    rationale = `Kvaliteten håller: medium-snitt ${fmt(mediumMean)} vs high-snitt ${fmt(highMean)} (delta ${fmt(delta)}). ${lowCount} låga ratings — under tröskel. Hypotesen att Algorithm-mode subsumerar high bekräftad så långt.`;
  } else {
    recommendation = 'INCONCLUSIVE — gränsfall';
    rationale = `Medium-snitt ${fmt(mediumMean)} vs high-snitt ${fmt(highMean)} (delta ${fmt(delta)}, mellan -0.5 och -1.0). ${lowCount} låga ratings. Rekommendation: utöka mätperiod 7 dagar till.`;
  }
}

const report = `---
MOC: "[[060 Anteckningar MOC]]"
Skapad: 2026-05-07
Förändrad: 2026-05-07
Länkar:
  - "[[Ogmios]]"
  - "[[effortLevel-utvärdering]]"
tags:
  - status-avslutad
Innehåll:
---

# effortLevel-utvärdering 2026-05-07

Auto-genererad av \`~/.claude/scripts/effortlevel-evaluation.ts\` via launchd-jobb \`com.ogmios.effortleveleval\`.

## Bakgrund

Carl ändrade \`effortLevel\` från \`"high"\` till \`"medium"\` i \`~/.claude/settings.json\` 2026-04-30. Hypotes: Algorithm-mode (7-fas-protokoll) ger redan explicit reasoning depth, så high är delvis redundant investering.

Backup: \`~/.claude/backups/sprint2-6-20260430/root/settings.json.backup-pre-effortlevel-change-20260430\`

## Mätdata (7-dagars fönster)

| Metrik | Värde |
|--------|-------|
| Medium-perioden start | 2026-04-30 |
| Medium-ratings antal | ${mediumRatings.length} |
| Medium-snitt | ${fmt(mediumMean)} |
| High-baseline fönster | 2026-04-23 → 2026-04-30 |
| High-ratings antal (ratings.jsonl) | ${highRatings.length} |
| High-ratings antal (signals.jsonl fallback) | ${highSignals.length} |
| High-snitt (vald källa) | ${fmt(highMean)} |
| Delta (medium - high) | ${mediumMean !== null && highMean !== null ? fmt(mediumMean - highMean) : 'n/a'} |
| Låga ratings under medium-perioden | ${lowCount} |

## Rekommendation

**${recommendation}**

${rationale}

## Beslutslogik

- delta ≥ -0.5 OCH lowCount < 3 → BEHÅLL medium
- delta < -1.0 ELLER lowCount ≥ 3 → RULLA TILLBAKA till high
- däremellan → INCONCLUSIVE, förläng mätperiod
- mediumRatings < 3 → INCONCLUSIVE, för lite data

## Manuell rollback (om rekommendation kräver)

\`\`\`bash
cp ~/.claude/backups/sprint2-6-20260430/root/settings.json.backup-pre-effortlevel-change-20260430 \\
   ~/.claude/settings.json
\`\`\`

Eller editera direkt: \`effortLevel: "medium"\` → \`"high"\`.

---

*Detta dokument skapades automatiskt. settings.json har INTE ändrats av detta skript.*
`;

mkdirSync(WORK, { recursive: true });
writeFileSync(REPORT, report, 'utf8');

console.log(`[effortlevel-evaluation] Rapport skriven till ${REPORT}`);
console.log(`[effortlevel-evaluation] Rekommendation: ${recommendation}`);
