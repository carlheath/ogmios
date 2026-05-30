#!/usr/bin/env bun
/**
 * DelegationGuard.hook.ts — Nudge subagent_type selection (PreToolUse)
 *
 * PURPOSE
 * Adresserar F3.1 i 20260429 Systemgenomgang kritisk: 80% av Task-anrop
 * delegates to subagent_type="general-purpose" when specialised agents
 * (chronicle-researcher, intelligence-researcher, person-researcher, etc.) skulle
 * would fit better. This is a discovery failure: agent-discovery via description
 * is probabilistic, not deterministic.
 *
 * The hook is *advisory* (system reminder, does not block). When the model picks
 * general-purpose with a prompt that triggers a specialist, a reminder is
 * injected about a better choice. The model may still choose general-purpose if
 * verkligen passar bäst.
 *
 * Inspired by Miessler PAI v4.0.3 AgentExecutionGuard.hook.ts (which handles
 * om background-execution-mönstret). Carls variant adresserar typ-routing
 * a different concern: subagent execution rules).
 *
 * BEHAVIOUR
 * - subagent_type missing → warn (ask for explicit type)
 * - subagent_type="general-purpose" + prompt matches specialist trigger → warn with suggestion
 * - subagent_type="general-purpose" + no specialist match → pass (legitimate fallback)
 * - any other subagent_type → pass (explicit specialist choice)
 *
 * SIDE EFFECT (C4 från Sprint 2)
 * Loggar varje Task-anrop till ~/.claude/memory/learnings/agent-delegations.jsonl
 * so distribution can be analysed over 14d to verify <50% target.
 *
 * TRIGGER: PreToolUse (matcher: Task)
 * KILL SWITCH: DISABLE_DELEGATION_GUARD=1
 * EXIT CODE: alltid 0 (advisory; never block)
 */

import { appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { logHookFailure } from './utils/safe-run.ts';
import { appendEvent } from './utils/observability-transport.ts';

if (process.env.DISABLE_DELEGATION_GUARD === '1') {
  process.exit(0);
}

interface HookInput {
  tool_name: string;
  tool_input: {
    subagent_type?: string;
    description?: string;
    prompt?: string;
  };
}

// Agent → trigger keywords. Source: ~/.claude/agents/*.md "Triggers:" lines.
// Lowercase, partial-match. Order matters minimally (first hit wins).
const AGENT_TRIGGERS: Array<[string, string[]]> = [
  ['chronicle-researcher', [
    'krönika', 'kronika', 'chronicle', 'opinion piece', 'bloggtext',
  ]],
  ['intelligence-researcher', [
    'omvärld', 'omvarld', 'geopolitik', 'geopolitical', 'hybrid threat', 'hybridhot',
    'nordic', 'baltic', 'ryssland', 'russia', 'eu defense', 'totalförsvar',
    'säkerhetspolitik', 'security policy', 'nato',
  ]],
  ['person-researcher', [
    'person research', 'who is', 'research person', 'prepare meeting',
    'prepare meeting', 'bakgrund om', 'background on', 'personakt', 'personundersökning',
    'interview prep',
  ]],
  ['academic-researcher', [
    'phd', 'doktorand', 'avhandling', 'thesis', 'dissertation', 'litteraturöversikt',
    'literature review', 'methodology', 'metod', 'akademisk forskning',
    'academic research', 'kapitelutkast', 'chapter draft',
  ]],
  ['meeting-processor', [
    'process meeting', 'bearbeta möte', 'mötesanteckningar', 'meeting notes',
    'extract actions', 'åtgärder från möte', 'meeting follow-up', 'mötesuppföljning',
  ]],
  ['ml-researcher', [
    'ml research', 'ai models', 'huggingface', 'machine learning', 'nya modeller',
    'ai papers', 'datasets', 'model comparison',
  ]],
  ['social-researcher', [
    'bluesky', 'social media', 'sociala medier', 'trending topics',
    'vad pratar folk om', 'social listening', 'community tracking',
    'digital presence',
  ]],
  ['source-processor', [
    'process source', 'bearbeta källa', 'readwise', 'zotero', 'extract insights',
    'källbearbetning', 'source to note', 'import source',
  ]],
  ['project-processor', [
    'project report', 'projektrapport', 'status report', 'statusrapport',
    'leveransrapport', 'deliverable', 'projektsammanfattning', 'project summary',
  ]],
  ['ux-researcher', [
    'ux research', 'design patterns', 'tillgänglighet', 'accessibility',
    'användartest', 'user testing', 'interaction design', 'designsystem',
    'design system', 'competitive analysis', 'konkurrentanalys',
  ]],
];

function suggestAgent(text: string): { agent: string; matched: string } | null {
  const lower = text.toLowerCase();
  for (const [agent, triggers] of AGENT_TRIGGERS) {
    for (const trigger of triggers) {
      if (lower.includes(trigger)) {
        return { agent, matched: trigger };
      }
    }
  }
  return null;
}

async function readStdin(timeoutMs = 1000): Promise<string> {
  return new Promise((resolve) => {
    let data = '';
    const timer = setTimeout(() => resolve(data), timeoutMs);
    process.stdin.on('data', (chunk) => { data += chunk.toString(); });
    process.stdin.on('end', () => { clearTimeout(timer); resolve(data); });
    process.stdin.on('error', () => { clearTimeout(timer); resolve(''); });
  });
}

function logDelegation(entry: object): void {
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const logDir = join(paiDir, 'memory', 'learnings');
    mkdirSync(logDir, { recursive: true });
    appendFileSync(join(logDir, 'agent-delegations.jsonl'), JSON.stringify(entry) + '\n');
  } catch {
    // Never fail on log write.
  }
}

function emitWarn(message: string): void {
  console.log(`<system-reminder>DelegationGuard: ${message}</system-reminder>`);
}

async function main(): Promise<void> {
  const raw = await readStdin();
  if (!raw) process.exit(0);

  let data: HookInput;
  try {
    data = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  // The harness emits the subagent tool as 'Agent' (formerly 'Task'). Match both so
  // the guard keeps firing on every delegation regardless of harness naming.
  if (data.tool_name !== 'Task' && data.tool_name !== 'Agent') process.exit(0);

  const subagentType = (data.tool_input?.subagent_type ?? '').trim();
  const description = (data.tool_input?.description ?? '').trim();
  const prompt = (data.tool_input?.prompt ?? '').trim();

  // C4: log every Task call for 14d distribution analysis
  logDelegation({
    timestamp: new Date().toISOString(),
    subagent_type: subagentType || '(missing)',
    description: description.slice(0, 200),
    prompt_length: prompt.length,
    session_id: process.env.CLAUDE_SESSION_ID,
  });

  // Sektion 4.13: Emit agent.invoked event till observability-bus
  appendEvent(
    'agent.invoked',
    {
      subagent_type: subagentType || '(missing)',
      description: description.slice(0, 100),
      prompt_length: prompt.length,
    },
    'DelegationGuard'
  );

  // No subagent_type → defaults to general-purpose; nudge for explicit choice
  if (!subagentType) {
    const haystack = `${description} ${prompt}`;
    const suggestion = suggestAgent(haystack);
    if (suggestion) {
      emitWarn(
        `Task called without subagent_type (defaults to general-purpose). ` +
        `Prompt mentions "${suggestion.matched}" — consider subagent_type: "${suggestion.agent}" instead. ` +
        `If general-purpose is genuinely needed, set subagent_type: "general-purpose" explicitly to silence this warning.`
      );
      appendEvent(
        'agent.nudged',
        { from: '(missing)', suggested: suggestion.agent, matched: suggestion.matched },
        'DelegationGuard'
      );
    }
    process.exit(0);
  }

  // Explicit non-general-purpose → silent pass
  if (subagentType !== 'general-purpose') process.exit(0);

  // general-purpose chosen — check if a specialist would fit
  const haystack = `${description} ${prompt}`;
  const suggestion = suggestAgent(haystack);
  if (suggestion) {
    emitWarn(
      `subagent_type="general-purpose" but prompt matches "${suggestion.matched}" → ` +
      `specialist agent "${suggestion.agent}" likely fits better. ` +
      `F3.1 in systemgenomgång: 80% of delegations go to general-purpose; goal is <50%. ` +
      `Override only if you've considered ${suggestion.agent} and ruled it out.`
    );
    appendEvent(
      'agent.nudged',
      { from: 'general-purpose', suggested: suggestion.agent, matched: suggestion.matched },
      'DelegationGuard'
    );
  }

  process.exit(0);
}

main().catch((error) => {
  logHookFailure('DelegationGuard', error);
  process.exit(0); // fail-open
});
