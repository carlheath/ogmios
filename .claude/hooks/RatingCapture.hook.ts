#!/usr/bin/env bun
/**
 * RatingCapture.hook.ts — Explicit rating capture + low-rating learning files
 *
 * Sprint 3 / H3 i 20260429 Systemgenomgang kritisk. Adresserar F6.7
 * (rules/steering-rules-user.md är tom) och G7+D3 (LEARN-fas producerar inget).
 *
 * Adapted från Daniel Miessler PAI v4.0.3 RatingCapture.hook.ts. Carls variant:
 * - Heuristisk explicit-rating-detection (samma pattern som Miessler)
 * - Skriver ratings.jsonl med strukturerat schema
 * - För låga ratings (<5): skapar detaljerad markdown i low-ratings/YYYY-MM/
 * - INGEN Haiku-inference i v1 (kräver Carls aktiva opt-in via ENABLE_HAIKU_SENTIMENT=1
 *   som inte är implementerat än — heuristik räcker för MVP)
 * - KOEXISTERAR med befintlig signal-capture.ts (additivt, ingen radering)
 *
 * Skillnaden mot signal-capture.ts:
 * - Detta är RATINGS specifikt (1-10 i ledningen av meddelandet)
 * - Genererar LEARN-konsumerbar markdown för låga ratings (det som saknades)
 * - Schema-aligned med Miessler för framtida automation
 *
 * TRIGGER: UserPromptSubmit
 * KILL SWITCH: DISABLE_RATING_CAPTURE=1
 */

import { appendFileSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { logHookFailure } from './utils/safe-run.ts';

if (process.env.DISABLE_RATING_CAPTURE === '1') {
  process.exit(0);
}

interface HookInput {
  prompt?: string;
  user_prompt?: string;
  session_id?: string;
  transcript_path?: string;
}

interface RatingEntry {
  timestamp: string;
  rating: number;
  session_id: string;
  source: 'explicit';
  comment?: string;
}

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const LEARNINGS_DIR = join(PAI_DIR, 'memory', 'learnings');
const RATINGS_FILE = join(LEARNINGS_DIR, 'ratings.jsonl');
const LOW_RATINGS_DIR = join(LEARNINGS_DIR, 'low-ratings');

// ── Explicit rating parser (adapted from Miessler) ──

function parseExplicitRating(prompt: string): { rating: number; comment?: string } | null {
  const trimmed = prompt.trim();

  // Number (1-10) at start, possibly followed by separator + comment.
  const match = trimmed.match(/^(10|[1-9])(?:\s*[-:/]\s*|\s+)?(.*)$/);
  if (!match) return null;

  const rating = parseInt(match[1], 10);
  if (rating < 1 || rating > 10) return null;

  // Reject if number is followed by digit/letter without separator: "10/10", "3.5", "7th", "5x"
  const afterNumber = trimmed.slice(match[1].length);
  if (afterNumber.length > 0 && /^[/.\dA-Za-z]/.test(afterNumber)) {
    // Special case: "X/10" form is OK (treated as rating)
    if (!/^\s*\/\s*10\b/.test(afterNumber)) return null;
  }

  let rest = match[2]?.trim() || '';

  // Reject if comment starts with non-rating sentence words
  if (rest) {
    const sentenceStarters = /^(items?|things?|steps?|files?|lines?|bugs?|issues?|errors?|times?|minutes?|hours?|days?|seconds?|percent|%|th\b|st\b|nd\b|rd\b|of\b|in\b|at\b|to\b|the\b|a\b|an\b|stycken\b|saker\b|gånger\b|av\b|i\b|på\b)/i;
    if (sentenceStarters.test(rest)) return null;
  }

  return { rating, comment: rest || undefined };
}

// ── Low-rating learning capture ──

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

function captureLowRatingLearning(
  rating: number,
  comment: string | undefined,
  prompt: string,
  sessionId: string
): void {
  if (rating >= 5) return;

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = pad(now.getMonth() + 1);
  const dd = pad(now.getDate());
  const hh = pad(now.getHours());
  const min = pad(now.getMinutes());
  const ss = pad(now.getSeconds());

  const yearMonth = `${yyyy}-${mm}`;
  const dir = join(LOW_RATINGS_DIR, yearMonth);
  mkdirSync(dir, { recursive: true });

  const filename = `${yyyy}-${mm}-${dd}-${hh}${min}${ss}_LEARNING_low-rating-${rating}.md`;
  const filepath = join(dir, filename);

  const content = `---
capture_type: LEARNING
timestamp: ${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}
rating: ${rating}
source: explicit
session_id: ${sessionId}
auto_captured: true
tags: [low-rating, improvement-opportunity]
---

# Low rating captured: ${rating}/10

**Date:** ${yyyy}-${mm}-${dd}
**Rating:** ${rating}/10
**Detection:** explicit (numeric rating leading message)
${comment ? `**Comment:** ${comment}` : ''}

## Raw prompt

${prompt}

## Improvement notes

Rating ${rating}/10 from Carl. Use this as improvement opportunity.

Reading instructions:
- Compare against ratings ≥7 to find what worked then but not now
- Check whether prompt indicates a recurring pattern (search ratings.jsonl)
- Consider whether a behaviour rule update in ~/.claude/rules/behaviour.md would prevent recurrence

Manual triage by Carl recommended for ratings 1-3.
`;

  writeFileSync(filepath, content, 'utf-8');
  console.error(`[RatingCapture] Captured low-rating learning: ${filepath}`);
}

// ── Main ──

async function main(): Promise<void> {
  let raw: string;
  try {
    raw = await Bun.stdin.text();
  } catch {
    process.exit(0);
  }
  if (!raw.trim()) process.exit(0);

  let input: HookInput;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const prompt = (input.prompt ?? input.user_prompt ?? '').trim();
  if (!prompt || prompt.length < 1) process.exit(0);

  const sessionId = input.session_id || process.env.CLAUDE_SESSION_ID || `s${Date.now()}`;

  const result = parseExplicitRating(prompt);
  if (!result) process.exit(0);

  // Persist explicit rating
  mkdirSync(LEARNINGS_DIR, { recursive: true });
  const entry: RatingEntry = {
    timestamp: new Date().toISOString(),
    rating: result.rating,
    session_id: sessionId,
    source: 'explicit',
  };
  if (result.comment) entry.comment = result.comment;

  appendFileSync(RATINGS_FILE, JSON.stringify(entry) + '\n', 'utf-8');
  console.error(`[RatingCapture] Wrote explicit rating ${result.rating} to ratings.jsonl`);

  // Generate detailed learning file for low ratings
  if (result.rating < 5) {
    captureLowRatingLearning(result.rating, result.comment, prompt, sessionId);
  }

  process.exit(0);
}

main().catch((error) => {
  logHookFailure('RatingCapture', error);
  process.exit(0);
});
