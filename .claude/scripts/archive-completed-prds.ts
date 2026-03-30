#!/usr/bin/env bun

/**
 * Archive completed PRDs older than 14 days.
 * Moves from WORK/ to WORK/_archived/ and logs to completed-log.jsonl
 */

import { readdir, readFile, mkdir, rename, appendFile } from "fs/promises";
import { join } from "path";

const WORK_DIR = join(
  process.env.PAI_DIR || join(process.env.HOME!, ".claude"),
  "memory",
  "WORK"
);
const ARCHIVE_DIR = join(WORK_DIR, "_archived");
const LOG_FILE = join(WORK_DIR, "completed-log.jsonl");
const MAX_AGE_DAYS = 14;

async function main() {
  await mkdir(ARCHIVE_DIR, { recursive: true });

  const entries = await readdir(WORK_DIR, { withFileTypes: true });
  const dirs = entries.filter(
    (e) => e.isDirectory() && !e.name.startsWith("_")
  );

  let archived = 0;

  for (const dir of dirs) {
    const prdPath = join(WORK_DIR, dir.name, "PRD.md");

    try {
      const content = await readFile(prdPath, "utf-8");

      // Check if completed
      if (!content.includes("phase: complete")) continue;

      // Parse updated date from frontmatter
      const match = content.match(/updated:\s*(.+)/);
      if (!match) continue;

      const updated = new Date(match[1].trim());
      const age = (Date.now() - updated.getTime()) / (1000 * 60 * 60 * 24);

      if (age < MAX_AGE_DAYS) continue;

      // Extract task name
      const taskMatch = content.match(/task:\s*"?(.+?)"?\s*$/m);
      const task = taskMatch?.[1] || dir.name;

      // Archive
      const dest = join(ARCHIVE_DIR, dir.name);
      await rename(join(WORK_DIR, dir.name), dest);

      // Log
      const logEntry = {
        slug: dir.name,
        task,
        completed: updated.toISOString(),
        archived: new Date().toISOString(),
      };
      await appendFile(LOG_FILE, JSON.stringify(logEntry) + "\n");

      archived++;
      console.log(`Archived: ${dir.name} (${Math.floor(age)} days old)`);
    } catch {
      // No PRD.md or parse error — skip
    }
  }

  console.log(`Done. Archived ${archived} PRD(s).`);
}

main().catch(console.error);
