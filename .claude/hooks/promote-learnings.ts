#!/usr/bin/env bun

/**
 * promote-learnings.ts
 *
 * Validation Pipeline: Promotes learnings from auto-extracted → validated.
 * Implements Miessler's principle: "If I use it twice, it becomes a pattern."
 *
 * Triggers: SessionEnd (runs periodically)
 *
 * Flow:
 * - auto-extracted.md (captured) → uses >= 2 → patterns.md/mistakes.md (validated)
 * - validated → uses >= 5 → marked as "core" (always loaded)
 */

import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface UsageEntry {
  uses: number;
  lastUsed: string;
  validated: boolean;
  appliesTo: string[];
  promotedAt?: string;
}

interface UsageData {
  version?: string;
  lastUpdated?: string;
  patterns: Record<string, UsageEntry>;
  mistakes: Record<string, UsageEntry>;
  promotionThresholds?: {
    captured_to_validated: number;
    validated_to_core: number;
  };
}

interface PromotionCandidate {
  key: string;
  type: 'pattern' | 'mistake';
  uses: number;
  appliesTo: string[];
  content?: string;
}

const DEFAULT_THRESHOLDS = {
  captured_to_validated: 2,
  validated_to_core: 5,
};

function loadUsageData(paiDir: string): UsageData {
  const usagePath = join(paiDir, 'memory', 'learnings', 'learning-usage.json');
  try {
    if (existsSync(usagePath)) {
      return JSON.parse(readFileSync(usagePath, 'utf-8'));
    }
  } catch (e) {
    console.error('[promote-learnings] Could not load usage data:', e);
  }
  return { patterns: {}, mistakes: {} };
}

function saveUsageData(paiDir: string, data: UsageData): void {
  const usagePath = join(paiDir, 'memory', 'learnings', 'learning-usage.json');
  data.lastUpdated = new Date().toISOString();
  writeFileSync(usagePath, JSON.stringify(data, null, 2));
}

function findPromotionCandidates(usage: UsageData): PromotionCandidate[] {
  const thresholds = usage.promotionThresholds || DEFAULT_THRESHOLDS;
  const candidates: PromotionCandidate[] = [];

  // Check patterns
  for (const [key, entry] of Object.entries(usage.patterns)) {
    if (!entry.validated && entry.uses >= thresholds.captured_to_validated) {
      candidates.push({
        key,
        type: 'pattern',
        uses: entry.uses,
        appliesTo: entry.appliesTo,
      });
    }
  }

  // Check mistakes
  for (const [key, entry] of Object.entries(usage.mistakes)) {
    if (!entry.validated && entry.uses >= thresholds.captured_to_validated) {
      candidates.push({
        key,
        type: 'mistake',
        uses: entry.uses,
        appliesTo: entry.appliesTo,
      });
    }
  }

  return candidates;
}

function formatPatternEntry(candidate: PromotionCandidate): string {
  const title = candidate.key.split('-').map(w =>
    w.charAt(0).toUpperCase() + w.slice(1)
  ).join(' ');

  return `
## ${title} (Auto-Promoted)

**Pattern:** [Auto-promoted from usage - needs description]

**How it Works:**
- Used ${candidate.uses} times in sessions
- Applies to: ${candidate.appliesTo.join(', ')}

**Why it Works:**
- Validated through repeated successful use

**Validated:** Ogmios ${new Date().toISOString().split('T')[0]} (auto-promoted)

**Apply When:** ${candidate.appliesTo.join(', ')}

---
`;
}

function formatMistakeEntry(candidate: PromotionCandidate): string {
  const title = candidate.key.split('-').map(w =>
    w.charAt(0).toUpperCase() + w.slice(1)
  ).join(' ');

  return `
## ${title} (Auto-Promoted)

**What Happened:**
[Auto-promoted from usage - needs description]

**Why it Failed:**
- Occurred ${candidate.uses} times despite being documented

**Solution:**
[Needs manual review]

**Lesson:** This mistake keeps recurring. Add explicit prevention.

**Status:** Active - needs review

---
`;
}

function appendToValidatedFile(paiDir: string, candidate: PromotionCandidate): boolean {
  const learningsDir = join(paiDir, 'memory', 'learnings');
  const targetFile = candidate.type === 'pattern'
    ? join(learningsDir, 'patterns.md')
    : join(learningsDir, 'mistakes.md');

  try {
    const entry = candidate.type === 'pattern'
      ? formatPatternEntry(candidate)
      : formatMistakeEntry(candidate);

    // Append before the footer
    const content = readFileSync(targetFile, 'utf-8');

    // Find the last "---" separator before the footer
    const footerMatch = content.match(/\*\*Total (Patterns|Mistakes|Optimizations):\*\*/);
    if (footerMatch && footerMatch.index !== undefined) {
      const beforeFooter = content.slice(0, footerMatch.index);
      const footer = content.slice(footerMatch.index);

      // Update the count in footer
      const newCount = (parseInt(footer.match(/\d+/)?.[0] || '0') + 1).toString();
      const updatedFooter = footer.replace(/\*\*Total.*?:\*\* \d+/, `**Total ${candidate.type === 'pattern' ? 'Patterns' : 'Mistakes'}:** ${newCount}`);

      writeFileSync(targetFile, beforeFooter + entry + updatedFooter);
    } else {
      // No footer found — append and warn
      console.error(`[promote-learnings] Warning: no footer found in ${targetFile}, appending at end`);
      appendFileSync(targetFile, entry);
    }

    return true;
  } catch (e) {
    console.error(`[promote-learnings] Could not append to ${targetFile}:`, e);
    return false;
  }
}

function logPromotion(paiDir: string, candidate: PromotionCandidate): void {
  const logPath = join(paiDir, 'memory', 'learnings', 'promotion-log.md');

  const logEntry = `
## ${new Date().toISOString().split('T')[0]} - Promoted: ${candidate.key}

- **Type:** ${candidate.type}
- **Uses:** ${candidate.uses}
- **Applies to:** ${candidate.appliesTo.join(', ')}
- **Action:** Auto-promoted to validated

---
`;

  try {
    if (!existsSync(logPath)) {
      writeFileSync(logPath, `# Learning Promotion Log\n\nAuto-promoted learnings from validation pipeline.\n\n---\n`);
    }
    appendFileSync(logPath, logEntry);
  } catch (e) {
    // Silent fail for logging
  }
}

async function main() {
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');

    // Skip for subagents
    const claudeProjectDir = process.env.CLAUDE_PROJECT_DIR || '';
    const isSubagent = claudeProjectDir.includes('/.claude/agents/') ||
                      process.env.CLAUDE_AGENT_TYPE !== undefined;

    if (isSubagent) {
      process.exit(0);
    }

    // Load usage data
    const usage = loadUsageData(paiDir);

    // Find candidates for promotion
    const candidates = findPromotionCandidates(usage);

    if (candidates.length === 0) {
      console.error('[promote-learnings] No candidates for promotion');
      process.exit(0);
    }

    console.error(`[promote-learnings] Found ${candidates.length} promotion candidates`);

    let promoted = 0;
    for (const candidate of candidates) {
      // Append to validated file
      const success = appendToValidatedFile(paiDir, candidate);

      if (success) {
        // Mark as validated in usage data
        const category = candidate.type === 'pattern' ? 'patterns' : 'mistakes';
        if (usage[category][candidate.key]) {
          usage[category][candidate.key].validated = true;
          usage[category][candidate.key].promotedAt = new Date().toISOString();
        }

        // Log the promotion
        logPromotion(paiDir, candidate);

        promoted++;
        console.error(`✅ Promoted: ${candidate.key} (${candidate.type})`);
      }
    }

    // Save updated usage data
    saveUsageData(paiDir, usage);

    console.error(`[promote-learnings] Promoted ${promoted}/${candidates.length} candidates`);

  } catch (error) {
    console.error('[promote-learnings] Error:', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('promote-learnings', error);
    process.exit(0);
  }
}

main();
