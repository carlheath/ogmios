#!/usr/bin/env bun

/**
 * extract-learnings.ts (v2.0 - Smart Filtering)
 *
 * Analyzes session transcripts for learning indicators and extracts
 * patterns/mistakes to the learnings system.
 *
 * Implements Miessler's "LEARN" phase with PRECISION filtering:
 * - Intent-based patterns (not just keywords)
 * - Validates learning is actionable
 * - Tracks usage for validation pipeline
 *
 * Triggers: SessionEnd (after capture-session-summary.ts)
 */

import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

// Intent-based learning patterns (much more precise than keywords)
const LEARNING_PATTERNS = [
  // Explicit learning statements
  { pattern: /I (discovered|realized|learned|figured out) that (.+?)[.!\n]/gi, type: 'insight' as const, extract: 2 },
  { pattern: /The (problem|issue|bug) was (.+?)[.!\n]/gi, type: 'mistake' as const, extract: 2 },
  { pattern: /The (solution|fix|answer) (is|was) (.+?)[.!\n]/gi, type: 'pattern' as const, extract: 3 },
  { pattern: /Next time (I should|we should) (.+?)[.!\n]/gi, type: 'lesson' as const, extract: 2 },
  { pattern: /This (failed|broke|didn't work) because (.+?)[.!\n]/gi, type: 'mistake' as const, extract: 2 },
  { pattern: /The correct approach is (.+?)[.!\n]/gi, type: 'pattern' as const, extract: 1 },

  // Root cause analysis
  { pattern: /Root cause:? (.+?)[.!\n]/gi, type: 'insight' as const, extract: 1 },
  { pattern: /The real issue was (.+?)[.!\n]/gi, type: 'insight' as const, extract: 1 },

  // Pattern recognition
  { pattern: /This pattern works:? (.+?)[.!\n]/gi, type: 'pattern' as const, extract: 1 },
  { pattern: /Always (.+?) when (.+?)[.!\n]/gi, type: 'pattern' as const, extract: 0 },
  { pattern: /Never (.+?) because (.+?)[.!\n]/gi, type: 'mistake' as const, extract: 0 },

  // Swedish equivalents
  { pattern: /Jag (upptäckte|insåg|lärde mig) att (.+?)[.!\n]/gi, type: 'insight' as const, extract: 2 },
  { pattern: /Problemet var (.+?)[.!\n]/gi, type: 'mistake' as const, extract: 1 },
  { pattern: /Lösningen (är|var) (.+?)[.!\n]/gi, type: 'pattern' as const, extract: 2 },
  { pattern: /Nästa gång (ska|bör) jag (.+?)[.!\n]/gi, type: 'lesson' as const, extract: 2 },

  // Swedish extended — covers how Ogmios actually writes
  { pattern: /Problemet (löst|fixat|åtgärdat):?\s*(.+?)[.!\n]/gi, type: 'mistake' as const, extract: 2 },
  { pattern: /Det visade sig att (.+?)[.!\n]/gi, type: 'insight' as const, extract: 1 },
  { pattern: /Orsaken var (.+?)[.!\n]/gi, type: 'insight' as const, extract: 1 },
  { pattern: /(Borde|Skulle) ha (.+?) istället/gi, type: 'lesson' as const, extract: 0 },
  { pattern: /Det som (fungerade|löste det) var (.+?)[.!\n]/gi, type: 'pattern' as const, extract: 2 },
  { pattern: /Felet (berodde|orsakades) (på|av) (.+?)[.!\n]/gi, type: 'mistake' as const, extract: 3 },
];

// Noise filters - skip these even if they match patterns
const NOISE_FILTERS = [
  /Ogmios READY/i,
  /TASK ANALYSIS/i,
  /Operating context/i,
  /Session mode/i,
  /Available:/i,
  /^\s*\|/,  // Table rows
  /^\s*-\s*\[/,  // Checklist items
  /^#{1,3}\s/,  // Headers without content
  /```/,  // Code blocks
  /^\s*$/,  // Empty lines
];

// Quality validators - learning must pass at least one
const QUALITY_VALIDATORS = [
  (text: string) => text.length >= 15 && text.length <= 400,  // Reasonable length (lowered from 20/300)
  (text: string) => !text.includes('```'),  // Not code-heavy
  (text: string) => !/^\d+\./.test(text),  // Not a numbered list item
  (text: string) => text.split(' ').length >= 3,  // At least 3 words (lowered from 5)
];

interface LearningExtraction {
  type: 'pattern' | 'mistake' | 'insight' | 'lesson';
  content: string;
  context: string;
  date: string;
  confidence: 'high' | 'medium' | 'low';
  appliesTo: string[];
}

function isNoise(text: string): boolean {
  return NOISE_FILTERS.some(filter =>
    typeof filter === 'string' ? text.includes(filter) : filter.test(text)
  );
}

function passesQuality(text: string): boolean {
  return QUALITY_VALIDATORS.filter(v => v(text)).length >= 2;
}

function detectTaskType(text: string): string[] {
  const types: string[] = [];
  const lower = text.toLowerCase();

  if (lower.includes('hook') || lower.includes('typescript') || lower.includes('code') || lower.includes('implement')) {
    types.push('coding');
  }
  if (lower.includes('skill') || lower.includes('trigger') || lower.includes('routing')) {
    types.push('skills');
  }
  if (lower.includes('pattern') || lower.includes('mistake') || lower.includes('learning')) {
    types.push('system-design');
  }
  if (lower.includes('skriv') || lower.includes('write') || lower.includes('text')) {
    types.push('writing');
  }
  if (lower.includes('research') || lower.includes('undersök') || lower.includes('find')) {
    types.push('research');
  }

  return types.length > 0 ? types : ['general'];
}

function extractLearnings(text: string, date: string): LearningExtraction[] {
  const extractions: LearningExtraction[] = [];

  for (const learningPattern of LEARNING_PATTERNS) {
    let match;
    const regex = new RegExp(learningPattern.pattern.source, learningPattern.pattern.flags);

    while ((match = regex.exec(text)) !== null) {
      const fullMatch = match[0];
      const extractedContent = learningPattern.extract === 0
        ? fullMatch
        : match[learningPattern.extract] || fullMatch;

      // Skip noise
      if (isNoise(fullMatch)) continue;
      if (!passesQuality(extractedContent)) continue;

      // Determine confidence based on pattern specificity
      const confidence: 'high' | 'medium' | 'low' =
        fullMatch.length > 50 && extractedContent.length > 20 ? 'high' :
        extractedContent.length > 15 ? 'medium' : 'low';

      extractions.push({
        type: learningPattern.type,
        content: extractedContent.trim(),
        context: fullMatch.trim(),
        date,
        confidence,
        appliesTo: detectTaskType(fullMatch),
      });
    }
  }

  // Deduplicate by content similarity
  const unique = extractions.filter((ext, index, self) =>
    index === self.findIndex(e =>
      e.content.toLowerCase().includes(ext.content.toLowerCase().slice(0, 20)) ||
      ext.content.toLowerCase().includes(e.content.toLowerCase().slice(0, 20))
    )
  );

  // Only return high and medium confidence
  return unique.filter(e => e.confidence !== 'low');
}

function updateUsageTracker(paiDir: string, extractions: LearningExtraction[]): void {
  const usagePath = join(paiDir, 'memory', 'learnings', 'learning-usage.json');

  try {
    let usage: any = { patterns: {}, mistakes: {}, taskTypes: [] };
    if (existsSync(usagePath)) {
      usage = JSON.parse(readFileSync(usagePath, 'utf-8'));
    }

    // Track new extractions
    for (const ext of extractions) {
      const key = ext.content.slice(0, 50).toLowerCase().replace(/\s+/g, '-');
      const category = ext.type === 'mistake' ? 'mistakes' : 'patterns';

      if (!usage[category][key]) {
        usage[category][key] = {
          uses: 0,
          lastUsed: ext.date,
          validated: false,
          appliesTo: ext.appliesTo,
        };
      }
      usage[category][key].uses++;
      usage[category][key].lastUsed = ext.date;
    }

    usage.lastUpdated = new Date().toISOString();
    writeFileSync(usagePath, JSON.stringify(usage, null, 2));
  } catch (e) {
    console.error('[extract-learnings] Could not update usage tracker:', e);
  }
}

function formatExtractions(extractions: LearningExtraction[]): string {
  if (extractions.length === 0) return '';

  let content = '';
  for (const ext of extractions) {
    content += `\n## [${ext.date}] ${ext.type.toUpperCase()}: ${ext.content.slice(0, 60)}...\n`;
    content += `**Type:** ${ext.type}\n`;
    content += `**Confidence:** ${ext.confidence}\n`;
    content += `**Applies to:** ${ext.appliesTo.join(', ')}\n\n`;
    content += `${ext.context}\n\n---\n`;
  }

  return content;
}

async function main() {
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const learningsDir = join(paiDir, 'memory', 'learnings');
    const autoLearningsPath = join(learningsDir, 'auto-extracted.md');

    // Ensure learnings directory exists
    if (!existsSync(learningsDir)) {
      mkdirSync(learningsDir, { recursive: true });
    }

    // Read input from stdin (session data)
    let input = '';
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        input += decoder.decode(value, { stream: true });
      }
    } catch (e) {
      // Silent fail
    }

    if (!input) {
      console.error('[extract-learnings] No input received');
      process.exit(0);
    }

    // Parse session data
    let transcriptPath = '';
    try {
      const parsed = JSON.parse(input);
      transcriptPath = parsed.transcript_path;
    } catch (e) {
      console.error('[extract-learnings] Could not parse input');
      process.exit(0);
    }

    if (!transcriptPath || !existsSync(transcriptPath)) {
      console.error('[extract-learnings] No valid transcript path');
      process.exit(0);
    }

    // Read transcript
    const transcript = readFileSync(transcriptPath, 'utf-8');
    const today = new Date().toISOString().split('T')[0];

    // Extract all assistant messages
    const lines = transcript.split('\n');
    let allAssistantText = '';

    for (const line of lines) {
      try {
        const entry = JSON.parse(line);
        if (entry.type === 'assistant' && entry.message?.content) {
          const textContent = entry.message.content
            .filter((c: any) => c.type === 'text')
            .map((c: any) => c.text)
            .join('\n');
          allAssistantText += textContent + '\n';
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }

    // Extract learnings with smart filtering
    const extractions = extractLearnings(allAssistantText, today);

    if (extractions.length === 0) {
      console.error('[extract-learnings] No high-quality learnings detected');
      process.exit(0);
    }

    // Update usage tracker
    updateUsageTracker(paiDir, extractions);

    // Read existing content to check for header
    let existingContent = '';
    if (existsSync(autoLearningsPath)) {
      existingContent = readFileSync(autoLearningsPath, 'utf-8');
    }

    // Check if we need to add header
    const needsHeader = !existingContent.includes('# Auto-Extracted Learnings') ||
                        existingContent.includes('## Recent Learnings (Last 30 days)');

    // If file was reset (has "Recent Learnings" placeholder), start fresh
    if (existingContent.includes('## Recent Learnings (Last 30 days)')) {
      // Add after the "Recent Learnings" header
      const newContent = existingContent.replace(
        /## Recent Learnings \(Last 30 days\)\n\n\*New learnings appear here automatically[\s\S]*?---\n/,
        `## Recent Learnings (Last 30 days)\n${formatExtractions(extractions)}`
      );
      writeFileSync(autoLearningsPath, newContent);
    } else {
      // Append to existing
      appendFileSync(autoLearningsPath, formatExtractions(extractions));
    }

    const typeBreakdown = extractions.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.error(`✅ Extracted ${extractions.length} high-quality learnings`);
    console.error(`   Types: ${Object.entries(typeBreakdown).map(([k, v]) => `${k}:${v}`).join(', ')}`);
    console.error(`   Confidence: ${extractions.filter(e => e.confidence === 'high').length} high, ${extractions.filter(e => e.confidence === 'medium').length} medium`);

  } catch (error) {
    console.error('[extract-learnings] Error:', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('extract-learnings', error);
    process.exit(0); // Non-blocking
  }
}

main();
