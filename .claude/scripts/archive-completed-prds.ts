#!/usr/bin/env bun

/**
 * archive-completed-prds.ts
 *
 * Moves completed PRDs older than 14 days to WORK/_archived/.
 * Appends summary to completed-log.jsonl.
 *
 * Run manually: bun ~/.claude/scripts/archive-completed-prds.ts
 * Or add as async SessionEnd hook.
 */

import { readFileSync, readdirSync, statSync, mkdirSync, existsSync, appendFileSync, renameSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const WORK_DIR = join(PAI_DIR, 'MEMORY', 'WORK');
const ARCHIVE_DIR = join(WORK_DIR, '_archived');
const LOG_PATH = join(WORK_DIR, 'completed-log.jsonl');

const DAYS_THRESHOLD = 14;
const now = Date.now();
const msThreshold = DAYS_THRESHOLD * 24 * 60 * 60 * 1000;

function parseFrontmatter(content: string): Record<string, string> {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const fm: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const [key, ...rest] = line.split(':');
    if (key && rest.length) {
      fm[key.trim()] = rest.join(':').trim().replace(/^["']|["']$/g, '');
    }
  }
  return fm;
}

function main() {
  if (!existsSync(WORK_DIR)) {
    console.error('WORK dir not found');
    process.exit(0);
  }

  mkdirSync(ARCHIVE_DIR, { recursive: true });

  const dirs = readdirSync(WORK_DIR).filter(d => {
    if (d.startsWith('_') || d.startsWith('.')) return false;
    try { return statSync(join(WORK_DIR, d)).isDirectory(); } catch { return false; }
  });

  let archived = 0;
  for (const dir of dirs) {
    const prdPath = join(WORK_DIR, dir, 'PRD.md');
    if (!existsSync(prdPath)) continue;

    const content = readFileSync(prdPath, 'utf-8');
    const fm = parseFrontmatter(content);

    if (fm.phase !== 'complete') continue;

    // Check age
    const updated = fm.updated ? new Date(fm.updated).getTime() : 0;
    if (!updated || (now - updated) < msThreshold) continue;

    // Archive
    const dest = join(ARCHIVE_DIR, dir);
    renameSync(join(WORK_DIR, dir), dest);

    // Log summary
    const summary = {
      slug: fm.slug || dir,
      task: fm.task || 'unknown',
      effort: fm.effort || 'unknown',
      started: fm.started || '',
      completed: fm.updated || '',
      archived_at: new Date().toISOString(),
    };
    appendFileSync(LOG_PATH, JSON.stringify(summary) + '\n');
    archived++;
    console.error(`📦 Archived: ${dir}`);
  }

  console.error(`\n✅ Archived ${archived} completed PRDs (${dirs.length - archived} remain active)`);
}

main();
