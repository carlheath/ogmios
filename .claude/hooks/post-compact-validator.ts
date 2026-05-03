#!/usr/bin/env bun
/**
 * PostCompact Hook - Triggered after context compaction
 *
 * Validates that critical context survived compaction and injects
 * recovery guidance if state appears lost.
 *
 * Works in tandem with context-compression-hook.ts (PreCompact):
 * PreCompact saves state + injects preservation instructions
 * PostCompact validates what survived + recovers if needed
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface HookInput {
  session_id: string;
  transcript_path: string;
  hook_event_name: string;
}

function findLatestPRD(): { path: string; frontmatter: string } | null {
  // Sektion 5.10 i PAI 5.0-uppgradering: läs ISA.md först, PRD.md som fallback.
  // Pulj B-migration 2026-05-01 konverterade 11 PRD:er till ISA. Pulj A bevarar PRD-format.
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  // Note: WORK-mappen är på 'memory' (lowercase) i Carls system, inte 'MEMORY'
  const workDir = join(paiDir, 'memory', 'WORK');

  try {
    const dirs = readdirSync(workDir)
      .filter(d => {
        try {
          return statSync(join(workDir, d)).isDirectory() && !d.startsWith('_');
        } catch {
          return false;
        }
      })
      .sort()
      .reverse();

    for (const dir of dirs) {
      // ISA.md först (post-migration), PRD.md fallback
      for (const fname of ['ISA.md', 'PRD.md']) {
        const fp = join(workDir, dir, fname);
        try {
          const content = readFileSync(fp, 'utf-8');
          const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
          if (fmMatch) {
            return { path: fp, frontmatter: fmMatch[1] };
          }
        } catch {
          continue;
        }
      }
    }
  } catch {
    // WORK dir may not exist
  }

  return null;
}

function getModifiedFilesFromLog(): string[] {
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  const logPath = join(paiDir, 'memory', 'updates', 'compaction-log.md');

  try {
    const content = readFileSync(logPath, 'utf-8');
    const sections = content.split('\n## ');
    if (sections.length < 2) return [];

    const latest = sections[sections.length - 1];
    const fileMatches = latest.match(/- (.+\.(?:ts|md|json|yaml|py|js))/g);
    return fileMatches ? fileMatches.map(m => m.replace('- ', '')) : [];
  } catch {
    return [];
  }
}

async function main() {
  let hookInput: HookInput | null = null;

  try {
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();
    let input = '';

    const timeout = new Promise<void>(resolve => setTimeout(resolve, 500));
    const read = (async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        input += decoder.decode(value, { stream: true });
      }
    })();

    await Promise.race([read, timeout]);
    if (input.trim()) {
      hookInput = JSON.parse(input) as HookInput;
    }
  } catch {
    // Silently handle input errors
  }

  // Build recovery context
  const recoveryParts: string[] = [];

  // 1. Find active PRD (most reliable state indicator)
  const prd = findLatestPRD();
  if (prd) {
    recoveryParts.push(`**Active PRD:** \`${prd.path}\`\n\`\`\`yaml\n${prd.frontmatter}\n\`\`\``);
  }

  // 2. Check for recently modified files
  const modifiedFiles = getModifiedFilesFromLog();
  if (modifiedFiles.length > 0) {
    recoveryParts.push(`**Files modified this session:**\n${modifiedFiles.map(f => `- ${f}`).join('\n')}`);
  }

  // 3. Always inject recovery guidance
  const recoveryMessage = `<system-reminder>
POST-COMPACTION CONTEXT RECOVERY

Context was just compacted. If you've lost track of your current task:
1. Read the active PRD (see below) for task, phase, criteria status
2. Check MEMORY.md index for relevant project memories
3. Ask the user what you were working on if still unclear

${recoveryParts.length > 0 ? recoveryParts.join('\n\n') : 'No active PRD found. Ask the user for context.'}

Do NOT start new work without confirming your current task state.
</system-reminder>`;

  console.log(recoveryMessage);
  console.error('[post-compact-validator] Recovery context injected');

  process.exit(0);
}

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('post-compact-validator', error);
  process.exit(0);
});
