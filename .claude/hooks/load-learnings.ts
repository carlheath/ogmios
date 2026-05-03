#!/usr/bin/env bun

/**
 * load-learnings.ts (v2.0 - Task-Aware Injection)
 *
 * Injects RELEVANT learnings based on detected task type.
 * Implements Miessler's principle: "The right 3 learnings > 50 generic learnings."
 *
 * Triggers: SessionStart
 *
 * NEW in v2.0:
 * - Detects task type from first prompt (via UserPromptSubmit fallback)
 * - Loads only learnings that apply to that task type
 * - Tracks which learnings were shown for validation pipeline
 */

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface LearningEntry {
  title: string;
  summary: string;
  appliesTo: string[];
  date?: string;
  uses?: number;
}

interface UsageData {
  patterns: Record<string, { uses: number; lastUsed: string; validated: boolean; appliesTo: string[] }>;
  mistakes: Record<string, { uses: number; lastUsed: string; validated: boolean; appliesTo: string[] }>;
}

// Task type detection keywords
const TASK_TYPE_KEYWORDS: Record<string, string[]> = {
  writing: ['skriv', 'write', 'text', 'krönika', 'blogg', 'artikel', 'document', 'draft'],
  research: ['research', 'undersök', 'find', 'search', 'leta', 'sources', 'källor'],
  coding: ['code', 'implement', 'fix', 'bug', 'function', 'hook', 'typescript', 'python'],
  analysis: ['analyze', 'analysera', 'review', 'granska', 'assess', 'evaluate'],
  'system-design': ['architecture', 'design', 'structure', 'pattern', 'system'],
  optimization: ['optimize', 'performance', 'faster', 'reduce', 'improve'],
};

function detectTaskType(text: string): string[] {
  const lower = text.toLowerCase();
  const detected: string[] = [];

  for (const [taskType, keywords] of Object.entries(TASK_TYPE_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) {
      detected.push(taskType);
    }
  }

  return detected.length > 0 ? detected : ['general'];
}

function loadUsageData(paiDir: string): UsageData | null {
  const usagePath = join(paiDir, 'memory', 'learnings', 'learning-usage.json');
  try {
    if (existsSync(usagePath)) {
      return JSON.parse(readFileSync(usagePath, 'utf-8'));
    }
  } catch (e) {
    // Silent fail
  }
  return null;
}

function extractPatterns(patternsPath: string, taskTypes: string[], maxEntries: number = 5): LearningEntry[] {
  if (!existsSync(patternsPath)) return [];

  try {
    const content = readFileSync(patternsPath, 'utf-8');
    const entries: LearningEntry[] = [];

    const lines = content.split('\n');
    let currentPattern: LearningEntry | null = null;
    let inAppliesTo = false;

    for (const line of lines) {
      // Pattern header
      if (line.startsWith('## ') && !line.includes('Purpose') && !line.includes('Total') && !line.includes('Key')) {
        if (currentPattern && currentPattern.summary) {
          entries.push(currentPattern);
        }
        currentPattern = {
          title: line.replace('## ', '').trim(),
          summary: '',
          appliesTo: [],
        };
      }
      // Pattern description
      else if (currentPattern && line.startsWith('**Pattern:**')) {
        currentPattern.summary = line.replace('**Pattern:**', '').trim();
      }
      // Apply When section
      else if (currentPattern && line.startsWith('**Apply When:**')) {
        currentPattern.appliesTo = detectTaskType(line);
      }
      // Validated date
      else if (currentPattern && line.includes('**Validated:**') && line.includes('2026')) {
        currentPattern.date = '2026';
      }
    }

    if (currentPattern && currentPattern.summary) {
      entries.push(currentPattern);
    }

    // Filter by task type if specified
    let filtered = entries;
    if (taskTypes.length > 0 && !taskTypes.includes('general')) {
      filtered = entries.filter(e =>
        e.appliesTo.some(a => taskTypes.includes(a)) ||
        e.appliesTo.length === 0  // Include patterns without appliesTo
      );
    }

    // Prioritize recent patterns
    const sorted = filtered.sort((a, b) => {
      if (a.date === '2026' && b.date !== '2026') return -1;
      if (b.date === '2026' && a.date !== '2026') return 1;
      return 0;
    });

    return sorted.slice(0, maxEntries);
  } catch (e) {
    console.error('[load-learnings] Error reading patterns:', e);
    return [];
  }
}

function extractMistakes(mistakesPath: string, taskTypes: string[], maxEntries: number = 3): LearningEntry[] {
  if (!existsSync(mistakesPath)) return [];

  try {
    const content = readFileSync(mistakesPath, 'utf-8');
    const entries: LearningEntry[] = [];

    const lines = content.split('\n');
    let currentMistake: LearningEntry | null = null;

    for (const line of lines) {
      if (line.startsWith('## ') && !line.includes('Purpose') && !line.includes('Total')) {
        if (currentMistake && currentMistake.summary) {
          entries.push(currentMistake);
        }
        currentMistake = {
          title: line.replace('## ', '').trim(),
          summary: '',
          appliesTo: [],
        };
      }
      else if (currentMistake && line.startsWith('**What Happened:**')) {
        currentMistake.summary = line.replace('**What Happened:**', '').trim();
      }
      else if (currentMistake && line.startsWith('**Lesson:**')) {
        // Use lesson as appliesTo detector
        currentMistake.appliesTo = detectTaskType(line);
      }
      else if (currentMistake && line.includes('Status:**') && line.includes('FIXED')) {
        // Skip fixed mistakes unless relevant
        currentMistake.date = 'fixed';
      }
    }

    if (currentMistake && currentMistake.summary) {
      entries.push(currentMistake);
    }

    // Filter by task type and exclude fixed
    let filtered = entries.filter(e => e.date !== 'fixed');
    if (taskTypes.length > 0 && !taskTypes.includes('general')) {
      filtered = filtered.filter(e =>
        e.appliesTo.some(a => taskTypes.includes(a)) ||
        e.appliesTo.length === 0
      );
    }

    return filtered.slice(0, maxEntries);
  } catch (e) {
    console.error('[load-learnings] Error reading mistakes:', e);
    return [];
  }
}

function getRecentSessionChanges(historyDir: string, maxFiles: number = 2): string[] {
  const sessionsDir = join(historyDir, 'sessions');
  if (!existsSync(sessionsDir)) return [];

  try {
    const yearMonths = readdirSync(sessionsDir)
      .filter(d => /^\d{4}-\d{2}$/.test(d))
      .sort()
      .reverse();

    const changes: string[] = [];

    for (const ym of yearMonths) {
      const ymDir = join(sessionsDir, ym);
      const files = readdirSync(ymDir)
        .filter(f => f.endsWith('.md'))
        .sort()
        .reverse();

      for (const file of files) {
        if (changes.length >= maxFiles) break;

        const content = readFileSync(join(ymDir, file), 'utf-8');
        const summaryMatch = content.match(/## Summary\n(.+)/);
        if (summaryMatch) {
          changes.push(`${file.replace('.md', '')}: ${summaryMatch[1].slice(0, 60)}`);
        }
      }

      if (changes.length >= maxFiles) break;
    }

    return changes;
  } catch (e) {
    return [];
  }
}

function formatLearningsContext(
  patterns: LearningEntry[],
  mistakes: LearningEntry[],
  changes: string[],
  taskTypes: string[]
): string {
  const lines: string[] = ['# INSTITUTIONAL MEMORY (Auto-loaded)', ''];

  if (taskTypes.length > 0 && taskTypes[0] !== 'general') {
    lines.push(`**Detected task type:** ${taskTypes.join(', ')}`);
    lines.push('');
  }

  if (patterns.length > 0) {
    lines.push('## Recent Patterns (What Works)');
    for (const p of patterns) {
      lines.push(`- **${p.title}**: ${p.summary}`);
    }
    lines.push('');
  }

  if (mistakes.length > 0) {
    lines.push('## Avoid These Mistakes');
    for (const m of mistakes) {
      lines.push(`- **${m.title}**: ${m.summary}`);
    }
    lines.push('');
  }

  if (changes.length > 0) {
    lines.push('## Recent Session Changes');
    for (const c of changes) {
      lines.push(`- ${c}`);
    }
    lines.push('');
  }

  lines.push('Use this knowledge to inform your approach. Learn from past patterns and avoid known mistakes.');

  return lines.join('\n');
}

function trackLearningsShown(paiDir: string, patterns: LearningEntry[], mistakes: LearningEntry[]): void {
  const usagePath = join(paiDir, 'memory', 'learnings', 'learning-usage.json');

  try {
    let usage: UsageData = { patterns: {}, mistakes: {} };
    if (existsSync(usagePath)) {
      usage = JSON.parse(readFileSync(usagePath, 'utf-8'));
    }

    const today = new Date().toISOString().split('T')[0];

    // Track patterns shown
    for (const p of patterns) {
      const key = p.title.toLowerCase().replace(/\s+/g, '-').slice(0, 50);
      if (!usage.patterns[key]) {
        usage.patterns[key] = { uses: 0, lastUsed: today, validated: false, appliesTo: p.appliesTo };
      }
      usage.patterns[key].uses++;
      usage.patterns[key].lastUsed = today;
    }

    // Track mistakes shown
    for (const m of mistakes) {
      const key = m.title.toLowerCase().replace(/\s+/g, '-').slice(0, 50);
      if (!usage.mistakes[key]) {
        usage.mistakes[key] = { uses: 0, lastUsed: today, validated: false, appliesTo: m.appliesTo };
      }
      usage.mistakes[key].uses++;
      usage.mistakes[key].lastUsed = today;
    }

    writeFileSync(usagePath, JSON.stringify(usage, null, 2));
  } catch (e) {
    console.error('[load-learnings] Could not track shown learnings:', e);
  }
}

async function main() {
  try {
    // Skip for subagents
    const claudeProjectDir = process.env.CLAUDE_PROJECT_DIR || '';
    const isSubagent = claudeProjectDir.includes('/.claude/agents/') ||
                      process.env.CLAUDE_AGENT_TYPE !== undefined;

    if (isSubagent) {
      console.error('[load-learnings] Subagent - skipping');
      process.exit(0);
    }

    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const learningsDir = join(paiDir, 'memory', 'learnings');
    const historyDir = join(paiDir, 'history');

    const patternsPath = join(learningsDir, 'patterns.md');
    const mistakesPath = join(learningsDir, 'mistakes.md');

    // At SessionStart, we don't have user input yet, so load general learnings
    // Task-specific filtering happens via UserPromptSubmit hook for more precision
    const taskTypes: string[] = ['general'];

    const patterns = extractPatterns(patternsPath, taskTypes, 5);
    const mistakes = extractMistakes(mistakesPath, taskTypes, 3);
    const changes = getRecentSessionChanges(historyDir, 2);

    const totalItems = patterns.length + mistakes.length + changes.length;

    if (totalItems === 0) {
      console.error('[load-learnings] No learnings to inject');
      process.exit(0);
    }

    // Track what we showed
    trackLearningsShown(paiDir, patterns, mistakes);

    const context = formatLearningsContext(patterns, mistakes, changes, taskTypes);

    console.error(`✅ Loaded: ${patterns.length} patterns, ${mistakes.length} mistakes, ${changes.length} changes`);

    // Output to stdout
    const message = `<system-reminder>
${context}
</system-reminder>`;

    console.log(message);
    process.exit(0);

  } catch (error) {
    console.error('[load-learnings] Error:', error);
    process.exit(0);
  }
}

// E3 (Sprint 5) — top-level safety net
process.on('uncaughtException', async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('load-learnings', error);
  process.exit(0);
});
process.on('unhandledRejection', async (reason) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('load-learnings', reason);
  process.exit(0);
});

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('load-learnings', error);
  process.exit(0);
});
