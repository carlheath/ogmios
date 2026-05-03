#!/usr/bin/env bun

/**
 * prompt-processor.ts
 *
 * CONSOLIDATED HOOK: Replaces critical-rules-enforcer + first-response-enforcer + orchestration-reminder
 *
 * Triggers: UserPromptSubmit
 *
 * Behavior:
 * - First prompt (transcript < 10KB, not subagent):
 *   1. Output MANDATORY rules (direct, no system-reminder wrapper — Miessler pattern)
 *   2. Output READY block requirement (direct, no system-reminder wrapper)
 * - Every prompt (non-trivial):
 *   3. Assess complexity → output effort-aware orchestration reminder (system-reminder wrapped)
 *
 * Design:
 * - Single hook replaces 3 separate hooks → less latency
 * - Preserves Miessler direct-output pattern for critical rules
 * - Preserves system-reminder wrapper for advisory orchestration hints
 */

const FIRST_PROMPT_THRESHOLD = 10000; // bytes

type ComplexityLevel = 'trivial' | 'moderate' | 'complex';

interface ComplexityResult {
  level: ComplexityLevel;
  effort: 'low' | 'medium' | 'high';
  score: number;
}

// ─── Utility functions ───

async function readStdinJson(): Promise<Record<string, unknown> | null> {
  try {
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();
    let input = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      input += decoder.decode(value, { stream: true });
    }
    if (!input) return null;
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function isFirstPromptFromInput(input: Record<string, unknown> | null): boolean {
  try {
    if (!input) return true;
    const transcript = (input.transcript || '') as string;
    const size = typeof transcript === 'string'
      ? transcript.length
      : JSON.stringify(transcript).length;
    return size < FIRST_PROMPT_THRESHOLD;
  } catch {
    return true;
  }
}

function isSubagent(): boolean {
  return (process.env.CLAUDE_PROJECT_DIR || '').includes('/.claude/agents/') ||
         process.env.CLAUDE_AGENT_TYPE !== undefined;
}

function getUserMessageFromInput(input: Record<string, unknown> | null): string {
  try {
    if (!input) return '';
    return (input.prompt || input.userMessage || input.message || '') as string;
  } catch {
    return '';
  }
}

// ─── Part 1: Critical Rules (Miessler direct output, first prompt only) ───

function outputCriticalRules(): void {
  console.log(`
# Ogmios — Output Modes

Every response uses one mode. Classify before responding.

- MINIMAL — greetings, confirmations, single-word answers
- NATIVE — single-step tasks under 2 minutes
- ALGORITHM — multi-step, strategic or complex work

First line of response is the mode header. Then normal response.

## Output rules

- Match input language. Swedish in = Swedish out. English in = English out.
- End every response with a COMPLETED line in this exact shape:
    \`COMPLETED [SKILL: <skill>] <6-12 word summary>\`
  Replace \`<skill>\` with either (a) the literal name of a real skill you used, or (b) the literal word \`none\` if no skill was used. Never write the placeholder \`<skill>\`, \`name\`, or \`name-or-none\` literally — that is a discovery-failure tracked in F1.1.
  The summary must ALWAYS be in English, even when the rest of the response is Swedish — Ogmios voice (George, en-GB) reads this line aloud.
- First response of session: Ogmios READY / date / 2-3 relevant skills
`);
}

// ─── Part 2: Ready Block (Miessler direct output, first prompt only) ───

function outputReadyBlock(): void {
  const daName = process.env.DA || 'Ogmios';
  const date = new Date().toISOString().split('T')[0];

  console.log(`
First response opens with: ${daName} READY / ${date} / 2-3 relevant skills
Then mode header on next line.
`);
}

// ─── Part 3: Orchestration Reminder (system-reminder wrapped, every non-trivial prompt) ───

function assessComplexity(message: string): ComplexityResult {
  const complexIndicators = [
    /\b(create|build|implement|develop|design|analyze|research)\b/i,
    /\b(multiple|several|all|every|each)\b/i,
    /\b(system|architecture|infrastructure|pipeline)\b/i,
    /\b(compare|evaluate|assess|investigate)\b/i,
    /\b(skapa|bygga|implementera|utveckla|designa|analysera|forska|undersök)\b/i,
    /\b(bearbeta|extrahera|samla|hämta|processa)\b/i,
    /\b(flera|alla|varje|samtliga|multipla|antal)\b/i,
    /\b(system|arkitektur|infrastruktur|pipeline)\b/i,
    /\b(jämför|utvärdera|bedöm|undersök|granska)\b/i,
    /\b(dokument|guide|rapport|sammanställ|markdown)\b/i,
  ];

  const deepIndicators = [
    /\b(omvärld|geopolit|strategi|scenario|hypotes)\b/i,
    /\b(OSINT|personakt|due diligence|säkerhetsprövning)\b/i,
    /\b(avhandling|thesis|dissertation|literature review)\b/i,
    /\b(arkitektur|refaktor|migration|system design)\b/i,
    /\b(gioia|kodning|transkript|intervju)\b/i,
  ];

  const trivialIndicators = [
    /^(what|who|when|where|why|how)\s+is\b/i,
    /^(show|list|display|print)\s+/i,
    /\b(fix|typo|rename)\s+\w+\s*$/i,
    /^(vad|vem|när|var|varför|hur)\s+(är|var)\b/i,
    /^(visa|lista)\s+/i,
    /\b(fixa|rätta|byt namn)\s+\w+\s*$/i,
  ];

  for (const pattern of trivialIndicators) {
    if (pattern.test(message) && message.length < 100) {
      return { level: 'trivial', effort: 'low', score: 0 };
    }
  }

  let score = 0;
  for (const pattern of complexIndicators) {
    if (pattern.test(message)) score++;
  }
  for (const pattern of deepIndicators) {
    if (pattern.test(message)) score += 2;
  }
  if (message.length > 150) score++;
  if (message.length > 400) score++;

  if (score < 2) return { level: 'trivial', effort: 'low', score };
  if (score < 5) return { level: 'moderate', effort: 'medium', score };
  return { level: 'complex', effort: 'high', score };
}

function outputOrchestrationReminder(message: string): void {
  const { level, effort, score } = assessComplexity(message);

  // MINIMAL/trivial bypass — no orchestration overhead for greetings/confirmations
  if (level === 'trivial') {
    console.error(`[prompt-processor] Trivial task (score=${score}) - no orchestration reminder`);
    // Emit event även för trivial så observability täcker hela spannet
    emitClassificationEvent('trivial', score, 'MINIMAL', 'minimal');
    return;
  }

  // Sprint 6 / G3 fix: distinguish NATIVE (moderate) from ALGORITHM (complex).
  let suggestedMode: 'NATIVE' | 'ALGORITHM';
  let effortTier: string;
  let tierName: string;
  let protocol: string;

  if (level === 'complex') {
    suggestedMode = 'ALGORITHM';
    effortTier = 'Advanced/Deep';
    tierName = score >= 7 ? 'deep' : 'advanced';
    protocol = '→ Read ~/.claude/system/Algorithm.md and follow 7-phase protocol.';
  } else {
    // moderate complexity → NATIVE (single-step, under 2 minutes)
    suggestedMode = 'NATIVE';
    effortTier = 'Standard';
    tierName = 'standard';
    protocol = '→ Single-step task. No 7-phase protocol needed.';
  }

  console.log(`<system-reminder>
MODE HINT: ${suggestedMode} suggested (complexity=${level}, score=${score}).
→ Effort tier: ${effortTier}
${protocol}
</system-reminder>`);

  console.error(`[prompt-processor] ${level} task (score=${score}, effort=${effort}, mode=${suggestedMode}, tier=${tierName})`);

  // Sektion 1.8: Emit både MODE och TIER till observability-bus.
  // Konsumeras av Algorithm OBSERVE-fas, CapabilityAudit, synthesize-learnings veckorapport.
  emitClassificationEvent(level, score, suggestedMode, tierName);
}

// Helper för observability-emission. Fail-safe — om bus saknas bryts inget.
function emitClassificationEvent(
  level: string,
  score: number,
  mode: string,
  tier: string
): void {
  try {
    // Lazy import för att undvika startup-cost om bus inte används
    const { appendEvent } = require('./utils/observability-transport');
    appendEvent(
      'mode.classified',
      { level, score, mode },
      'prompt-processor'
    );
    appendEvent(
      'tier.classified',
      { tier, score, mode },
      'prompt-processor'
    );
  } catch {
    // Tyst — observability-bus får aldrig blockera prompt-processing
  }
}

// ─── Part 4: Context Budget Warning ───

function getTranscriptSize(input: Record<string, unknown> | null): number {
  if (!input) return 0;
  const transcript = input.transcript;
  if (typeof transcript === 'string') return transcript.length;
  if (transcript) return JSON.stringify(transcript).length;
  return 0;
}

// Thresholds calibrated against 1M context window.
// Transcript bytes ≈ tokens * 4. 1M tokens ≈ 4MB transcript.
// Autocompact triggers at ~967K tokens ≈ ~3.9MB.
// We warn well before that.
const CONTEXT_WARNING_THRESHOLD = 2_400_000;  // ~60% of 4MB = ~600K tokens
const CONTEXT_CRITICAL_THRESHOLD = 3_000_000; // ~75% of 4MB = ~750K tokens

function outputContextWarning(transcriptSize: number): void {
  const pct = Math.round((transcriptSize / 4_000_000) * 100);

  if (transcriptSize >= CONTEXT_CRITICAL_THRESHOLD) {
    // Direct output (not system-reminder) for urgent warnings
    console.log(`<system-reminder>
⚠️ CONTEXT BUDGET ~${pct}%. Kompaktering nära.
Sammanfatta pågående arbete NU: vad är klart, vad återstår, vilka filer berördes.
Om du är i Algorithm-mode, uppdatera PRD:n med aktuell status innan kompaktering sker.
</system-reminder>`);
    console.error(`[prompt-processor] ⚠️ CONTEXT CRITICAL: ~${pct}% (${Math.round(transcriptSize/1024)}KB)`);
  } else if (transcriptSize >= CONTEXT_WARNING_THRESHOLD) {
    console.log(`<system-reminder>
Kontextbudget ~${pct}%. Överväg att avsluta nuvarande fas, delegera till agent, eller sammanfatta.
</system-reminder>`);
    console.error(`[prompt-processor] Context warning: ~${pct}% (${Math.round(transcriptSize/1024)}KB)`);
  }
}

// ─── Main ───

// E3 (Sprint 5) — top-level safety net
process.on('uncaughtException', async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('prompt-processor', error);
  process.exit(0);
});
process.on('unhandledRejection', async (reason) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('prompt-processor', reason);
  process.exit(0);
});

async function main() {
  try {
    if (isSubagent()) {
      console.error('[prompt-processor] Subagent - skipping');
      process.exit(0);
    }

    // Read hook data from stdin (Claude Code passes JSON via stdin)
    const input = await readStdinJson();
    const firstPrompt = isFirstPromptFromInput(input);

    // Part 1 + 2: First prompt only
    if (firstPrompt) {
      outputCriticalRules();
      outputReadyBlock();
      console.error('[prompt-processor] First prompt: critical rules + ready block injected');
    }

    // Part 3: Every non-trivial prompt
    const userMessage = getUserMessageFromInput(input);
    if (userMessage) {
      outputOrchestrationReminder(userMessage);
      console.error(`[prompt-processor] User message: "${userMessage.substring(0, 80)}"`);
    }

    // Part 4: Context budget warning (every prompt after first)
    if (!firstPrompt) {
      const transcriptSize = getTranscriptSize(input);
      if (transcriptSize > 0) {
        outputContextWarning(transcriptSize);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('[prompt-processor] Error (non-blocking):', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('prompt-processor', error);
    process.exit(0);
  }
}

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('prompt-processor', error);
  process.exit(0);
});
