#!/usr/bin/env bun
/**
 * archive-stale-work.ts
 *
 * Sprint 3 / D1 i 20260429 Systemgenomgang kritisk. Adresserar F4.1
 * (WORK/ har 51 aktiva projekt, >12 är >30 dagar gamla).
 *
 * Generell variant av archive-completed-prds.ts. Den senare arkiverar bara
 * PRDs som har `phase: complete` i frontmatter. Detta script hanterar
 * GENERELL åldring: alla WORK/-undermappar > N dagar (default 60) flyttas till
 * WORK/_archived/ baserat på mtime, oavsett innehåll.
 *
 * Run manually:
 *   bun ~/.claude/scripts/archive-stale-work.ts
 *   bun ~/.claude/scripts/archive-stale-work.ts --days 90
 *   bun ~/.claude/scripts/archive-stale-work.ts --dry-run
 *
 * Eller schemalägg via cron (G6).
 */

import { readdirSync, statSync, mkdirSync, existsSync, appendFileSync, renameSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const WORK_DIR = join(PAI_DIR, 'memory', 'WORK');
const ARCHIVE_DIR = join(WORK_DIR, '_archived');
const LOG_PATH = join(WORK_DIR, 'archive-log.jsonl');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const daysIdx = args.indexOf('--days');
const days = daysIdx >= 0 ? parseInt(args[daysIdx + 1], 10) : 60;

if (!Number.isFinite(days) || days < 1) {
  console.error(`Invalid --days value: ${days}`);
  process.exit(1);
}

const msThreshold = days * 24 * 60 * 60 * 1000;
const now = Date.now();

function getMostRecentMtime(dir: string): number {
  // Walk one level deep — most recent mtime among dir + children.
  let mostRecent = 0;
  try {
    mostRecent = statSync(dir).mtimeMs;
    for (const entry of readdirSync(dir)) {
      try {
        const p = join(dir, entry);
        const m = statSync(p).mtimeMs;
        if (m > mostRecent) mostRecent = m;
      } catch {}
    }
  } catch {}
  return mostRecent;
}

function main() {
  if (!existsSync(WORK_DIR)) {
    console.error(`WORK dir not found: ${WORK_DIR}`);
    process.exit(0);
  }

  if (!dryRun) mkdirSync(ARCHIVE_DIR, { recursive: true });

  const candidates = readdirSync(WORK_DIR).filter((name) => {
    if (name.startsWith('_') || name.startsWith('.')) return false; // skip _archived, .DS_Store, etc
    try {
      return statSync(join(WORK_DIR, name)).isDirectory();
    } catch {
      return false;
    }
  });

  console.error(`[archive-stale-work] Scanning ${candidates.length} entries in ${WORK_DIR}`);
  console.error(`[archive-stale-work] Threshold: ${days} days. Mode: ${dryRun ? 'DRY RUN' : 'ARCHIVE'}`);

  let archived = 0;
  let skipped = 0;

  for (const name of candidates) {
    const path = join(WORK_DIR, name);
    const mtime = getMostRecentMtime(path);
    if (!mtime) continue;

    const ageDays = Math.floor((now - mtime) / (24 * 60 * 60 * 1000));

    if ((now - mtime) < msThreshold) {
      skipped++;
      continue;
    }

    if (dryRun) {
      console.error(`  [dry-run] would archive: ${name} (age: ${ageDays}d)`);
      archived++;
      continue;
    }

    const dest = join(ARCHIVE_DIR, name);
    if (existsSync(dest)) {
      console.error(`  [skip] dest exists: ${dest}`);
      continue;
    }

    try {
      renameSync(path, dest);
      const entry = {
        name,
        age_days: ageDays,
        archived_at: new Date().toISOString(),
        threshold_days: days,
      };
      appendFileSync(LOG_PATH, JSON.stringify(entry) + '\n');
      archived++;
      console.error(`  📦 archived: ${name} (age: ${ageDays}d)`);
    } catch (e) {
      console.error(`  ⚠️ failed to archive ${name}: ${e}`);
    }
  }

  console.error(`\n[archive-stale-work] ${dryRun ? 'Would archive' : 'Archived'} ${archived}, kept ${skipped} active`);
  if (!dryRun && archived > 0) {
    console.error(`[archive-stale-work] Log: ${LOG_PATH}`);
  }
}

main();
