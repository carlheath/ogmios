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
 *   1. Output MANDATORY rules (direct, no system-reminder wrapper)
 *   2. Output READY block requirement (direct, no system-reminder wrapper)
 * - Every prompt (non-trivial):
 *   3. Assess complexity -> output effort-aware orchestration reminder (system-reminder wrapped)
 *
 * Design:
 * - Single hook replaces 3 separate hooks -> less latency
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

function outputCriticalRules(): void {
  console.log(`
=== MANDATORY RULES (ACTIVE FOR THIS SESSION) ===

These rules are NON-NEGOTIABLE. You MUST follow them on EVERY response.

1. LANGUAGE
   - Text output: MATCH input language (Swedish in = Swedish out)
   - Voice/completion markers: ALWAYS English keywords
   - Do NOT respond in wrong language

2. VOICE MARKERS (Required on EVERY response)
   End EVERY response with ONE of these (English only):
   - Standard: COMPLETED: [SKILL:name] [task description 6-12 words]
   - Custom voice: CUSTOM COMPLETED: [SKILL:name] [voice message <8 words]
   Do NOT skip voice markers. Do NOT use Swedish in markers.

3. SKILL ROUTING
   - SCAN user input for skill triggers BEFORE responding
   - If match found: ANNOUNCE "Activating [skill-name]"
   - For WRITING tasks: Load skill methodology BEFORE producing text
   - Do NOT produce content without checking skill routing first

4. AGENT DELEGATION
   - Tasks requiring >10 file reads or web searches: DELEGATE to agent
   - Research/gathering: Use specialized agents
   - Synthesis/final output: Keep in main context
   - Do NOT run 10+ searches in main context

5. EXECUTION MODES (Evaluate FIRST)
   - MINIMAL: Greetings, acknowledgments, "ok", "tack", "bra"
   - NATIVE: Single-step tasks under 2 minutes
   - ALGORITHM: Everything else -> Read ~/.claude/skills/CORE/Algorithm.md, follow 7-phase protocol
   - Declare mode in first output. Do NOT skip mode selection.

=== END MANDATORY RULES ===
`);
}

function outputReadyBlock(): void {
  const daName = process.env.DA || '<YOUR_AI_NAME>';
  const date = new Date().toISOString().split('T')[0];
  const workDir = process.env.CLAUDE_WORKING_DIRECTORY || process.env.PWD || process.cwd();
  const dirName = workDir.split('/').pop() || workDir;

  console.log(`
=== OUTPUT REQUIREMENT (FIRST RESPONSE) ===

Your response MUST begin with this block BEFORE addressing user request:

${daName} READY | ${date}
Operating context: ${dirName} (${workDir})
Session mode: [RESEARCH | ENGINEERING | CREATIVE | MIXED]
Available: [List 2-3 relevant skills/agents]

RULES:
- Do NOT skip this block
- Do NOT respond to user request UNTIL this block is output
- This is NON-NEGOTIABLE

Then select EXECUTION MODE (MINIMAL/NATIVE/ALGORITHM) before any work.

=== END OUTPUT REQUIREMENT ===
`);
}

function assessComplexity(message: string): ComplexityResult {
  const complexIndicators = [
    /\b(create|build|implement|develop|design|analyze|research)\b/i,
    /\b(multiple|several|all|every|each)\b/i,
    /\b(system|architecture|infrastructure|pipeline)\b/i,
    /\b(compare|evaluate|assess|investigate)\b/i,
    /\b(skapa|bygga|implementera|utveckla|designa|analysera|forska|unders\u00f6k)\b/i,
    /\b(bearbeta|extrahera|samla|h\u00e4mta|processa)\b/i,
    /\b(flera|alla|varje|samtliga|multipla|antal)\b/i,
    /\b(system|arkitektur|infrastruktur|pipeline)\b/i,
    /\b(j\u00e4mf\u00f6r|utv\u00e4rdera|bed\u00f6m|unders\u00f6k|granska)\b/i,
    /\b(dokument|guide|rapport|sammanst\u00e4ll|markdown)\b/i,
  ];

  const deepIndicators = [
    /\b(omv\u00e4rld|geopolit|strategi|scenario|hypotes)\b/i,
    /\b(OSINT|personakt|due diligence|s\u00e4kerhetspr\u00f6vning)\b/i,
    /\b(avhandling|thesis|dissertation|literature review)\b/i,
    /\b(arkitektur|refaktor|migration|system design)\b/i,
    /\b(gioia|kodning|transkript|intervju)\b/i,
  ];

  const trivialIndicators = [
    /^(what|who|when|where|why|how)\s+is\b/i,
    /^(show|list|display|print)\s+/i,
    /\b(fix|typo|rename)\s+\w+\s*$/i,
    /^(vad|vem|n\u00e4r|var|varf\u00f6r|hur)\s+(\u00e4r|var)\b/i,
    /^(visa|lista)\s+/i,
    /\b(fixa|r\u00e4tta|byt namn)\s+\w+\s*$/i,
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

  if (level === 'trivial') {
    console.error(`[prompt-processor] Trivial task (score=${score}) - no orchestration reminder`);
    return;
  }

  const suggestedMode = level === 'complex' ? 'ALGORITHM' : 'ALGORITHM';
  const effortTier = level === 'complex' ? 'Advanced/Deep' : 'Standard/Extended';

  console.log(`<system-reminder>
MODE HINT: ${suggestedMode} suggested (complexity=${level}, score=${score}).
-> Effort tier: ${effortTier}
-> Read ~/.claude/skills/CORE/Algorithm.md and follow 7-phase protocol.
</system-reminder>`);

  console.error(`[prompt-processor] ${level} task (score=${score}, effort=${effort})`);
}

function getTranscriptSize(input: Record<string, unknown> | null): number {
  if (!input) return 0;
  const transcript = input.transcript;
  if (typeof transcript === 'string') return transcript.length;
  if (transcript) return JSON.stringify(transcript).length;
  return 0;
}

const CONTEXT_WARNING_THRESHOLD = 2_400_000;
const CONTEXT_CRITICAL_THRESHOLD = 3_000_000;

function outputContextWarning(transcriptSize: number): void {
  const pct = Math.round((transcriptSize / 4_000_000) * 100);

  if (transcriptSize >= CONTEXT_CRITICAL_THRESHOLD) {
    console.log(`<system-reminder>
CONTEXT BUDGET ~${pct}%. Compaction imminent.
Summarize current work NOW: what is done, what remains, which files were touched.
If in Algorithm-mode, update the PRD with current status before compaction occurs.
</system-reminder>`);
    console.error(`[prompt-processor] CONTEXT CRITICAL: ~${pct}% (${Math.round(transcriptSize/1024)}KB)`);
  } else if (transcriptSize >= CONTEXT_WARNING_THRESHOLD) {
    console.log(`<system-reminder>
Context budget ~${pct}%. Consider wrapping up the current phase, delegating to an agent, or summarizing.
</system-reminder>`);
    console.error(`[prompt-processor] Context warning: ~${pct}% (${Math.round(transcriptSize/1024)}KB)`);
  }
}

async function main() {
  try {
    if (isSubagent()) {
      console.error('[prompt-processor] Subagent - skipping');
      process.exit(0);
    }

    const input = await readStdinJson();
    const firstPrompt = isFirstPromptFromInput(input);

    if (firstPrompt) {
      outputCriticalRules();
      outputReadyBlock();
      console.error('[prompt-processor] First prompt: critical rules + ready block injected');
    }

    const userMessage = getUserMessageFromInput(input);
    if (userMessage) {
      outputOrchestrationReminder(userMessage);
      console.error(`[prompt-processor] User message: "${userMessage.substring(0, 80)}"`);
    }

    if (!firstPrompt) {
      const transcriptSize = getTranscriptSize(input);
      if (transcriptSize > 0) {
        outputContextWarning(transcriptSize);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('[prompt-processor] Error (non-blocking):', error);
    process.exit(0);
  }
}

main();
