#!/usr/bin/env bun
/**
 * signal-capture.ts
 *
 * Captures user signals (ratings, feedback, satisfaction indicators)
 * from UserPromptSubmit events. Stores in ratings.jsonl for LEARN phase.
 *
 * Patterns detected:
 * - Numeric ratings: "8/10", "7 av 10", "betyg 9"
 * - Positive signals: "bra jobbat", "perfekt", "excellent", "spot on"
 * - Negative signals: "fel", "wrong", "nej", "inte vad jag bad om"
 * - Explicit feedback: "bättre om", "nästa gång", "föredrar"
 *
 * Non-blocking: only logs, never blocks user input.
 */

import { appendFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface HookInput {
  prompt?: string;
  [key: string]: any;
}

interface Signal {
  timestamp: string;
  type: 'rating' | 'positive' | 'negative' | 'feedback' | 'preference';
  value: string;
  raw: string;
  session_id: string;
}

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const SIGNALS_FILE = join(PAI_DIR, 'memory', 'learnings', 'signals.jsonl');

// Ensure directory exists
const dir = join(PAI_DIR, 'memory', 'learnings');
if (!existsSync(dir)) {
  mkdirSync(dir, { recursive: true });
}

// Read input
let input: HookInput;
try {
  const raw = require('fs').readFileSync('/dev/stdin', 'utf-8').trim();
  if (!raw) process.exit(0);
  input = JSON.parse(raw);
} catch {
  process.exit(0);
}

const prompt = input.prompt || '';
if (!prompt || prompt.length < 2) process.exit(0);

// Skip long prompts (not likely to be feedback)
if (prompt.length > 500) process.exit(0);

const signals: Signal[] = [];
const sessionId = process.env.CLAUDE_SESSION_ID || `s${Date.now()}-${process.pid}`;
const timestamp = new Date().toISOString();
const trimmed = prompt.trim();

// --- INSTRUCTION DETECTION ---
// If the message is an instruction (contains action verbs), skip positive/negative detection.
// Ratings are still captured if they LEAD the message.
const instructionVerbs = /\b(gör|ändra|lägg till|ta bort|skriv om|flytta|skapa|fixa|uppdatera|kör|visa|öppna|stäng|kopiera|byt|sätt|make|create|move|delete|add|remove|update|run|show|open|fix|write|change)\b/i;
const isInstruction = instructionVerbs.test(trimmed);

// --- NUMERIC RATINGS ---
// Only capture ratings that LEAD the message or ARE the entire message.
// "8/10 bra jobbat" = rating. "ta de 8/10 första" = not a rating.
const ratingLeadPatterns = [
  /^\s*(\d{1,2})\s*\/\s*10/i,
  /^\s*(\d{1,2})\s*av\s*10/i,
  /^\s*betyg[:\s]+(\d{1,2})/i,
  /^\s*rating[:\s]+(\d{1,2})/i,
  /^\s*(\d{1,2})\s*poäng/i,
  /^\s*(\d{1,2})\s*$/,  // Just a number alone
];

for (const pat of ratingLeadPatterns) {
  const match = trimmed.match(pat);
  if (match) {
    const num = parseInt(match[1]);
    if (num >= 1 && num <= 10) {
      signals.push({ timestamp, type: 'rating', value: String(num), raw: trimmed.slice(0, 200), session_id: sessionId });
      break;
    }
  }
}

// --- POSITIVE SIGNALS ---
// Only if message is SHORT (<80 chars) and NOT an instruction
if (!isInstruction && trimmed.length < 80) {
  const positivePatterns = [
    /\b(bra jobbat|perfekt|excellent|spot on|great job|nailed it|precis rätt|exakt vad jag ville)\b/i,
    /\b(tack|thanks|👍|🎉|💯)\s*$/i,
    /^(bra|nice|sweet|awesome|toppen)\s*[!.]*$/i,
  ];

  for (const pat of positivePatterns) {
    if (pat.test(trimmed)) {
      signals.push({ timestamp, type: 'positive', value: 'positive', raw: trimmed.slice(0, 200), session_id: sessionId });
      break;
    }
  }
}

// --- NEGATIVE SIGNALS ---
// Only if message is SHORT (<80 chars) and NOT an instruction.
// "gör om" alone is instruction, not feedback. "det var fel" is feedback.
if (!isInstruction && trimmed.length < 80) {
  const negativePatterns = [
    /\b(det var fel|det är fel|that'?s wrong|you'?re wrong|inte vad jag bad om|inte rätt|missförstod|misunderstood)\b/i,
    /\b(dåligt|useless|värdelös|hopplös)\b/i,
  ];

  for (const pat of negativePatterns) {
    if (pat.test(trimmed)) {
      signals.push({ timestamp, type: 'negative', value: 'negative', raw: trimmed.slice(0, 200), session_id: sessionId });
      break;
    }
  }
}

// --- FEEDBACK SIGNALS ---
// Explicit quality feedback about <YOUR_AI_NAME> output (any length, but must be about quality)
if (trimmed.length < 200) {
  const feedbackPatterns = [
    /\bjag gillar inte\b/i,
    /\bdet här (stämmer|fungerar) inte\b/i,
    /\bför (likt|lång|kort|generisk|generiskt)\b/i,
  ];

  for (const pat of feedbackPatterns) {
    if (pat.test(trimmed)) {
      signals.push({ timestamp, type: 'feedback', value: 'feedback', raw: trimmed.slice(0, 200), session_id: sessionId });
      break;
    }
  }
}

// --- PREFERENCE SIGNALS ---
// Strong preference statements only (not instructions)
if (!isInstruction && trimmed.length < 200) {
  const preferencePatterns = [
    /\bjag föredrar\b/i,
    /\bI prefer\b/i,
    /\baldrig (gör|använd)\b/i,
    /\bnever (do|use)\b/i,
  ];

  for (const pat of preferencePatterns) {
    if (pat.test(trimmed)) {
      signals.push({ timestamp, type: 'preference', value: 'preference', raw: trimmed.slice(0, 200), session_id: sessionId });
      break;
    }
  }
}

// Write signals
if (signals.length > 0) {
  for (const signal of signals) {
    appendFileSync(SIGNALS_FILE, JSON.stringify(signal) + '\n');
  }
  process.stderr.write(`📊 Signal captured: ${signals.map(s => s.type).join(', ')}\n`);
}

process.exit(0);
