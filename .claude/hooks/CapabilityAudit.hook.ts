#!/usr/bin/env bun
/**
 * CapabilityAudit.hook.ts — Logga Skill+Task-anrop för Algorithm-audit
 *
 * Sektion 1.4 i PAI 5.0-uppgradering. Adresserar phantom-capabilities-problem:
 * model listar capability men invokerar aldrig.
 *
 * TRIGGER: PostToolUse (matcher: Skill|Task)
 *
 * BETEENDE:
 * - Vid Skill-call: emittar capability.invoked event med tool=Skill, name=skill-name
 * - Vid Task-call: emittar capability.invoked event med tool=Task, name=subagent_type
 * - Skriver till observability-bus (~/.claude/state/events.jsonl)
 *
 * KONSUMERAS AV:
 * - Algorithm VERIFY-fas (manuellt via Read av events.jsonl)
 * - Framtida CapabilityAuditReport-CLI (Sektion 1.4b — ej än)
 *
 * GRACEFUL FAILURE: alla fel sväljs tyst. Audit-loggning får aldrig blockera tool-flow.
 */

import { logHookFailure } from './utils/safe-run';
import { appendEvent } from './utils/observability-transport';

process.on('uncaughtException', (error) => {
  logHookFailure('CapabilityAudit', error);
  process.exit(0);
});
process.on('unhandledRejection', (reason) => {
  logHookFailure('CapabilityAudit', reason);
  process.exit(0);
});

interface HookInput {
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  session_id?: string;
}

let input: HookInput;
try {
  input = JSON.parse(require('fs').readFileSync('/dev/stdin', 'utf-8'));
} catch {
  process.exit(0);
}

const toolName = input.tool_name || '';
const toolInput = input.tool_input || {};

// Only Skill + subagent (Task/Agent) calls are processed.
// The harness emits the subagent tool as 'Agent' (formerly 'Task'); match both.
if (toolName !== 'Skill' && toolName !== 'Task' && toolName !== 'Agent') {
  process.exit(0);
}

// Extract capability name based on tool
let capabilityName = '';
if (toolName === 'Skill') {
  capabilityName = (toolInput.skill as string) || '(unknown)';
} else if (toolName === 'Task' || toolName === 'Agent') {
  capabilityName = (toolInput.subagent_type as string) || '(unspecified)';
}

// Emit capability.invoked event
appendEvent(
  'capability.invoked',
  {
    tool: toolName,
    name: capabilityName,
    description: ((toolInput.description as string) || '').slice(0, 100),
  },
  'CapabilityAudit'
);

process.exit(0);
