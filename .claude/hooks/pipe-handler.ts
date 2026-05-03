#!/usr/bin/env bun

/**
 * pipe-handler.ts
 *
 * CONSOLIDATED HOOK: Replaces pipe-parser + pipe-continue
 *
 * Triggers: UserPromptSubmit
 *
 * Behavior:
 * 1. If pipe syntax detected (→, |, ->) and no active pipe → create pipe state, inject context
 * 2. If active pipe exists:
 *    - "continue"/"fortsätt" → advance to next step
 *    - "pipe abort"/"avbryt" → cancel pipeline
 *    - "pipe status"/"status" → show current state
 *    - Other text → treat as feedback
 */

import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

// ─── Types ───

interface PipeState {
  id: string;
  created: string;
  steps: Array<{
    skill: string;
    args: string | null;
    status: 'pending' | 'running' | 'complete';
    output?: string;
  }>;
  currentStep: number;
  totalSteps: number;
  active: boolean;
  lastOutput?: string;
}

// ─── Constants ───

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const PIPE_STATE_FILE = join(PAI_DIR, 'pipe-state.json');

// Strict pipe patterns: require slash-prefixed skill tokens on at least one side
// e.g., "/kronika → /granska" or "/kronika | granska"
// Must NOT match markdown tables, prose arrows, or code
const PIPE_PATTERNS = [
  /\/[\w-]+\s*→\s*\/?[\w-]+/,        // /skill → skill (requires leading /)
  /\/[\w-]+\s+\|\s+\/?[\w-]+/,       // /skill | skill (requires leading /)
  /\/[\w-]+\s*->\s*\/?[\w-]+/,       // /skill -> skill (requires leading /)
];

const CONTINUE_PATTERNS = [
  /^continue$/i, /^fortsätt$/i, /^kör$/i, /^kör vidare$/i,
  /^next$/i, /^vidare$/i, /^go$/i, /^ok$/i,
  /^bra[,.]?\s*(kör|fortsätt|vidare)?/i, /^yes$/i, /^ja$/i,
];

const ABORT_PATTERNS = [
  /^pipe\s+abort$/i, /^avbryt$/i, /^stop$/i,
  /^cancel$/i, /^pipe\s+stop$/i,
];

const STATUS_PATTERNS = [
  /^pipe\s+status$/i, /^pipeline\s+status$/i, /^status$/i,
];

// ─── State management ───

const PIPE_MAX_AGE_MS = 4 * 60 * 60 * 1000; // 4 hours max

function loadPipeState(): PipeState | null {
  try {
    if (existsSync(PIPE_STATE_FILE)) {
      const state = JSON.parse(readFileSync(PIPE_STATE_FILE, 'utf-8'));
      if (!state.active) return null;
      // Auto-expire stale pipelines
      const age = Date.now() - new Date(state.created).getTime();
      if (age > PIPE_MAX_AGE_MS) {
        console.error(`[pipe-handler] Expired stale pipeline (age: ${Math.round(age / 3600000)}h)`);
        clearPipeState();
        return null;
      }
      return state;
    }
  } catch { /* ignore */ }
  return null;
}

function savePipeState(state: PipeState): void {
  writeFileSync(PIPE_STATE_FILE, JSON.stringify(state, null, 2));
}

function clearPipeState(): void {
  try { if (existsSync(PIPE_STATE_FILE)) unlinkSync(PIPE_STATE_FILE); } catch { /* ignore */ }
}

function matchesPatterns(text: string, patterns: RegExp[]): boolean {
  const trimmed = text.trim();
  return patterns.some(p => p.test(trimmed));
}

// ─── Pipe Parser (new pipe detection) ───

function detectPipeSyntax(text: string): boolean {
  // Reject markdown tables (lines with multiple | separators)
  if (/^\s*\|.*\|.*\|/m.test(text)) return false;
  // Reject system-reminder content
  if (/<system-reminder>/i.test(text)) return false;
  // Reject multi-line prose (likely not a pipe command)
  if (text.split('\n').length > 5) return false;
  // Reject long text (pipe commands are short)
  if (text.length > 200) return false;
  // Must contain at least one slash-prefixed skill name
  if (!/\/[\w-]+/.test(text)) return false;
  return PIPE_PATTERNS.some(p => p.test(text));
}

function parseSteps(text: string): Array<{ skill: string; args: string | null }> {
  const segments = text.split(/\s*(?:→|->|\|)\s*/);
  const steps: Array<{ skill: string; args: string | null }> = [];

  for (const segment of segments) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^\/?(\w[\w-]*)\s*(?:"([^"]+)"|'([^']+)')?/);
    if (match) {
      steps.push({ skill: match[1].toLowerCase(), args: match[2] || match[3] || null });
    }
  }
  return steps;
}

function createPipeState(steps: Array<{ skill: string; args: string | null }>): PipeState {
  return {
    id: `pipe-${Date.now()}`,
    created: new Date().toISOString(),
    steps: steps.map(s => ({ skill: s.skill, args: s.args, status: 'pending' })),
    currentStep: 0,
    totalSteps: steps.length,
    active: true,
  };
}

function generatePipeContext(state: PipeState): string {
  const currentStep = state.steps[state.currentStep];
  const stepList = state.steps
    .map((s, i) => {
      const marker = i === state.currentStep ? '▶' : (i < state.currentStep ? '✓' : '○');
      return `${marker} ${i + 1}. /${s.skill}${s.args ? ` "${s.args}"` : ''}`;
    })
    .join('\n');

  return `
=== PIPE MODE ACTIVE ===

**Pipeline:** ${state.steps.map(s => s.skill).join(' → ')}
**Progress:** Step ${state.currentStep + 1} of ${state.totalSteps}

${stepList}

**CURRENT TASK:**
Execute skill: **${currentStep.skill}**${currentStep.args ? `\nWith input: "${currentStep.args}"` : ''}

**INSTRUCTIONS:**
1. Use the Skill tool with skill: "${currentStep.skill}"${currentStep.args ? ` and provide "${currentStep.args}" as the topic/input` : ''}
2. When complete, output the result clearly
3. End with the pipe status bar (shown below)

**IMPORTANT:** After completing this step, include this status bar:

\`\`\`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Steg ${state.currentStep + 1}/${state.totalSteps} klart | Nasta: ${state.currentStep + 1 < state.totalSteps ? state.steps[state.currentStep + 1].skill : '(sista steget)'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Skriv "continue" for att fortsatta (eller ge feedback forst)
\`\`\`

=== END PIPE MODE ===
`;
}

// ─── Pipe Continue (active pipe handling) ───

function generateContinueContext(state: PipeState): string {
  const currentStep = state.steps[state.currentStep];
  const prevStep = state.currentStep > 0 ? state.steps[state.currentStep - 1] : null;

  const stepList = state.steps
    .map((s, i) => {
      const marker = i === state.currentStep ? '▶' : (i < state.currentStep ? '✓' : '○');
      return `${marker} ${i + 1}. /${s.skill}${s.args ? ` "${s.args}"` : ''}`;
    })
    .join('\n');

  let prevOutputSection = '';
  if (state.lastOutput) {
    prevOutputSection = `
**INPUT FROM PREVIOUS STEP (${prevStep?.skill}):**
\`\`\`
${state.lastOutput}
\`\`\`
`;
  }

  return `
=== PIPE MODE CONTINUING ===

**Pipeline:** ${state.steps.map(s => s.skill).join(' → ')}
**Progress:** Step ${state.currentStep + 1} of ${state.totalSteps}

${stepList}

${prevOutputSection}

**CURRENT TASK:**
Execute skill: **${currentStep.skill}**
${prevOutputSection ? 'Use the input from the previous step shown above.' : ''}

**INSTRUCTIONS:**
1. Use the Skill tool with skill: "${currentStep.skill}"
2. ${state.lastOutput ? 'Apply it to the content from the previous step' : 'Execute the skill'}
3. Output the result clearly

${state.currentStep + 1 < state.totalSteps ? `
**After completing, include this status bar:**

\`\`\`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Steg ${state.currentStep + 1}/${state.totalSteps} klart | Nasta: ${state.steps[state.currentStep + 1].skill}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Skriv "continue" for att fortsatta (eller ge feedback forst)
\`\`\`
` : `
**This is the FINAL step. After completing, include:**

\`\`\`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Pipeline klar! (${state.totalSteps}/${state.totalSteps} steg genomforda)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
\`\`\`
`}

=== END PIPE CONTINUE ===
`;
}

function generateStatusContext(state: PipeState): string {
  const stepList = state.steps
    .map((s, i) => {
      const marker = s.status === 'complete' ? '✅' : (s.status === 'running' ? '🔄' : '⏳');
      return `${marker} ${i + 1}. /${s.skill}${s.args ? ` "${s.args}"` : ''} - ${s.status}`;
    })
    .join('\n');

  return `
=== PIPE STATUS ===

**Pipeline ID:** ${state.id}
**Created:** ${state.created}
**Progress:** Step ${state.currentStep + 1} of ${state.totalSteps}

${stepList}

**Commands:**
- \`continue\` - proceed to next step
- \`pipe abort\` - cancel pipeline

=== END STATUS ===
`;
}

function generateFeedbackContext(state: PipeState, feedback: string): string {
  const currentStep = state.steps[state.currentStep];
  return `
=== PIPE MODE - FEEDBACK RECEIVED ===

**Pipeline:** ${state.steps.map(s => s.skill).join(' → ')}
**Current Step:** ${state.currentStep + 1} of ${state.totalSteps} (${currentStep.skill})

**USER FEEDBACK:**
"${feedback}"

**INSTRUCTIONS:**
The user wants to modify something before continuing. Please:
1. Address their feedback
2. Make the requested changes or clarifications
3. Then show the updated result

After addressing feedback, include:
\`\`\`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Feedback hanterad | Skriv "continue" for att ga vidare
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
\`\`\`

=== END FEEDBACK ===
`;
}

// ─── Main ───

async function main() {
  try {
    // Skip for subagents
    if ((process.env.CLAUDE_PROJECT_DIR || '').includes('/.claude/agents/') ||
        process.env.CLAUDE_AGENT_TYPE !== undefined) {
      process.exit(0);
    }

    // Read user prompt from stdin
    let input = '';
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        input += decoder.decode(value, { stream: true });
      }
    } catch { /* silent */ }

    if (!input) {
      process.exit(0);
    }

    let userPrompt = '';
    try {
      const parsed = JSON.parse(input);
      userPrompt = parsed.prompt || '';
    } catch {
      userPrompt = input;
    }

    if (!userPrompt || userPrompt.length < 3) {
      process.exit(0);
    }

    const trimmedPrompt = userPrompt.trim();

    // ─── Check for active pipe first ───
    const existingState = loadPipeState();

    if (existingState) {
      // Handle abort
      if (matchesPatterns(trimmedPrompt, ABORT_PATTERNS)) {
        console.error('[pipe-handler] Pipeline aborted by user');
        clearPipeState();
        console.log(`<system-reminder>
=== PIPELINE AVBRUTEN ===
Pipeline "${existingState.id}" har avbrutits.
Du kan starta en ny pipeline nar du vill.
=== END ===
</system-reminder>`);
        process.exit(0);
      }

      // Handle status
      if (matchesPatterns(trimmedPrompt, STATUS_PATTERNS)) {
        console.error('[pipe-handler] Showing pipeline status');
        console.log(`<system-reminder>\n${generateStatusContext(existingState)}\n</system-reminder>`);
        process.exit(0);
      }

      // Handle continue
      if (matchesPatterns(trimmedPrompt, CONTINUE_PATTERNS)) {
        if (existingState.currentStep < existingState.totalSteps) {
          existingState.steps[existingState.currentStep].status = 'complete';
        }
        existingState.currentStep++;

        if (existingState.currentStep >= existingState.totalSteps) {
          console.error('[pipe-handler] Pipeline complete!');
          clearPipeState();
          console.log(`<system-reminder>
=== PIPELINE KLAR ===
Alla ${existingState.totalSteps} steg har genomforts!
Pipeline "${existingState.id}" ar nu avslutad.
=== END ===
</system-reminder>`);
          process.exit(0);
        }

        existingState.steps[existingState.currentStep].status = 'running';
        savePipeState(existingState);
        console.error(`[pipe-handler] Continuing to step ${existingState.currentStep + 1}: ${existingState.steps[existingState.currentStep].skill}`);
        console.log(`<system-reminder>\n${generateContinueContext(existingState)}\n</system-reminder>`);
        process.exit(0);
      }

      // Handle feedback (only if not a new pipe command)
      if (!detectPipeSyntax(trimmedPrompt)) {
        console.error('[pipe-handler] Treating input as feedback');
        console.log(`<system-reminder>\n${generateFeedbackContext(existingState, trimmedPrompt)}\n</system-reminder>`);
        process.exit(0);
      }
    }

    // ─── No active pipe: check for new pipe syntax ───
    if (!detectPipeSyntax(userPrompt)) {
      process.exit(0);
    }

    const steps = parseSteps(userPrompt);
    if (steps.length < 2) {
      process.exit(0);
    }

    console.error(`[pipe-handler] Detected pipeline: ${steps.map(s => s.skill).join(' → ')}`);

    const state = createPipeState(steps);
    state.steps[0].status = 'running';
    savePipeState(state);

    console.log(`<system-reminder>\n${generatePipeContext(state)}\n</system-reminder>`);
    process.exit(0);

  } catch (error) {
    console.error('[pipe-handler] Error:', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('pipe-handler', error);
    process.exit(0);
  }
}

main();
