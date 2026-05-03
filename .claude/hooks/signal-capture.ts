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
 * - Negative signals: configurable per language (default supports en + sv)
 * - Explicit feedback: "bättre om", "nästa gång", "föredrar"
 *
 * Non-blocking: only logs, never blocks user input.
 */

import { appendFileSync, mkdirSync, existsSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { logHookFailure } from './utils/safe-run.ts';

process.on('uncaughtException', (error) => {
  logHookFailure('signal-capture', error);
  process.exit(0);
});
process.on('unhandledRejection', (reason) => {
  logHookFailure('signal-capture', reason);
  process.exit(0);
});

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
if (!prompt) process.exit(0);

// Skip long prompts (not likely to be feedback)
if (prompt.length > 500) process.exit(0);

const signals: Signal[] = [];
const sessionId = (input.session_id as string) || process.env.CLAUDE_SESSION_ID || `s${Date.now()}-${process.pid}`;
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
// Explicit quality feedback about Ogmios output (any length, but must be about quality)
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

// ─── ENTITY MINING (Sektion 2.6) ───
// Detecta entity-omnämningar (Personer, Organisationer, Platser, Händelser, Källor, Forskning)
// and write candidates to KNOWLEDGE/_inbox.md for weekly review.
// Conservative pattern matching — better to miss candidates than flag false positives.

// Entity patterns: configure for your domain.
// These regexes mine entities the user frequently references in conversation.
// Customize the lists per your interests, work, or geography.
//
// To customize: add your frequently-mentioned names, organizations, places,
// and events here. The hook captures these as signals for the knowledge graph.
// Examples below are intentionally minimal; expand per your usage.
const ENTITY_PATTERNS: Array<{ type: string; patterns: RegExp[] }> = [
  // People: thinkers/authors you frequently reference
  { type: 'People', patterns: [
    // Add names like: /\b(FirstName)\s+[A-Z][a-z]+\b/g for first-name-led patterns
    // Or: /\b[A-Z][a-z]+\s+(LastName)\b/g for last-name-led patterns
  ]},
  // Organizations: companies, agencies, institutions you frequently cite
  { type: 'Organizations', patterns: [
    /\b(NATO|EU|UN|OECD|IMF)\b/g,  // common international acronyms
    /\b[A-Z]{3,}\b/g,  // generic acronyms 3+ chars (filter noise downstream)
  ]},
  // Places: cities/countries/regions you frequently reference
  { type: 'Places', patterns: [
    // Add specific places of interest
  ]},
  // Events: named events you frequently reference
  { type: 'Events', patterns: [
    // Add specific event names (conferences, exercises, programs)
  ]},
];

function mineEntities(text: string): Array<{ type: string; name: string }> {
  const found: Array<{ type: string; name: string }> = [];
  const seen = new Set<string>();
  for (const group of ENTITY_PATTERNS) {
    for (const pat of group.patterns) {
      const matches = text.match(pat);
      if (!matches) continue;
      for (const m of matches) {
        const key = `${group.type}:${m}`;
        if (seen.has(key)) continue;
        seen.add(key);
        found.push({ type: group.type, name: m });
      }
    }
  }
  return found;
}

const entities = mineEntities(prompt);
if (entities.length > 0) {
  try {
    const KNOWLEDGE_DIR = join(PAI_DIR, 'memory', 'KNOWLEDGE');
    const INBOX_FILE = join(KNOWLEDGE_DIR, '_inbox.md');
    if (!existsSync(KNOWLEDGE_DIR)) mkdirSync(KNOWLEDGE_DIR, { recursive: true });

    let inboxLines: string[] = [];
    inboxLines.push(`\n## ${timestamp} — session ${sessionId.slice(0, 12)}`);
    for (const e of entities) {
      inboxLines.push(`- [${e.type}] ${e.name}`);
    }
    inboxLines.push('');

    appendFileSync(INBOX_FILE, inboxLines.join('\n'));

    // Emit observability event
    try {
      const { appendEvent } = require('./utils/observability-transport.ts');
      for (const e of entities) {
        appendEvent('entity.candidate', { entity_type: e.type, name: e.name }, 'signal-capture');
      }
    } catch {}

    process.stderr.write(`🧬 Entity-kandidater: ${entities.length} → KNOWLEDGE/_inbox.md\n`);
  } catch {
    // Tyst — entity-mining får aldrig blockera
  }
}

// --- FAILURE CAPTURE ---
// When user gives a negative signal, dump context to FAILURES dir for later review.
// Triggers: rating <=3, type=negative, type=feedback.
// Dump is minimal v1: sentiment.json + CONTEXT.md. Transcript/tool-calls deferred to v2.
const failureSignal = signals.find(s =>
  (s.type === 'rating' && parseInt(s.value, 10) <= 3) ||
  s.type === 'negative' ||
  s.type === 'feedback'
);

if (failureSignal) {
  try {
    const date = new Date(failureSignal.timestamp);
    const yearMonth = failureSignal.timestamp.substring(0, 7); // YYYY-MM
    const hhmmss = failureSignal.timestamp.substring(11, 19).replace(/:/g, '');

    const words = failureSignal.raw.split(/\s+/).slice(0, 8).join(' ');
    const wordSlug = words
      .toLowerCase()
      .replace(/[^a-z0-9åäö\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50) || 'untitled';

    const slug = `${hhmmss}_${wordSlug}`;
    const failuresDir = join(PAI_DIR, 'memory', 'learnings', 'failures', yearMonth, slug);

    mkdirSync(failuresDir, { recursive: true });

    writeFileSync(
      join(failuresDir, 'sentiment.json'),
      JSON.stringify(failureSignal, null, 2)
    );

    const triggerLabel = failureSignal.type === 'rating'
      ? `rating ${failureSignal.value}/10`
      : failureSignal.type;

    const contextMd = `# Failure Context

**Captured:** ${failureSignal.timestamp}
**Session:** ${failureSignal.session_id}
**Trigger:** ${triggerLabel}
**Signal type:** ${failureSignal.type}

## Raw signal

\`\`\`
${failureSignal.raw}
\`\`\`

## Investigation

The user gave a negative signal here. Review the AI response immediately preceding this prompt to understand what went wrong.

To find the AI response, check transcripts at \`~/.claude/history/\` for session_id \`${failureSignal.session_id}\` around timestamp \`${failureSignal.timestamp}\`.

## Action items

- [ ] Read AI's previous turn
- [ ] Identify what triggered the negative signal
- [ ] Check if pattern matches any existing feedback memory
- [ ] If pattern is new, add to feedback memory
`;

    writeFileSync(join(failuresDir, 'CONTEXT.md'), contextMd);

    process.stderr.write(`📉 Failure captured: ${slug}\n`);
  } catch {
    // Never block user flow on dump failure
  }
}

process.exit(0);
