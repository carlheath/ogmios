#!/usr/bin/env bun
/**
 * security-validator.ts (v2 — pipeline-arkitektur)
 *
 * PreToolUse hook som kallar InspectorPipeline med PatternInspector.
 * Refaktorerad 2026-05-01 i Sektion 6.1.A av PAI 5.0-uppgraderingen.
 *
 * BETEENDE BEVARAT IDENTISKT MED V1:
 * - Endast Bash-tool processas (andra hoppas över)
 * - patterns.yaml läses + cachas
 * - Allowlist-prefix-match → critical patterns testas fortfarande
 * - severity 'block' → exit 2 (block)
 * - severity 'warn' → stderr + exit 0
 * - Fail-open vid bad input eller missing patterns.yaml
 *
 * NYA EGENSKAPER:
 * - Inspector-arkitekturen möjliggör tillägg av EgressInspector + RulesInspector i Sektion 6.1.B
 * - Coverage-utvidgning till Write/Edit/MultiEdit kommer i Sektion 6.1.C (denna refactor är bara Bash)
 * - Logging via logSecurityEvent → security-events.jsonl + observability-bus
 *
 * Exit codes:
 *   0 = allow (säkert eller allowlistat)
 *   2 = block (matchar block-pattern)
 *
 * Kill switch: DISABLE_SECURITY_VALIDATOR=1
 *
 * Triggers: PreToolUse (matcher: "Bash")
 *
 * BACKUP: original v1 ligger i security-validator.ts.bak (2026-05-01).
 */

import { readFileSync } from 'fs';
import { logHookFailure } from './utils/safe-run';
import { InspectorPipeline } from './security/pipeline';
import { createPatternInspector } from './security/inspectors/PatternInspector';
import { createEgressInspector } from './security/inspectors/EgressInspector';
import { createRulesInspector } from './security/inspectors/RulesInspector';
import type { InspectionContext } from './security/types';

process.on('uncaughtException', (error) => {
  logHookFailure('security-validator', error);
  process.exit(0);
});
process.on('unhandledRejection', (reason) => {
  logHookFailure('security-validator', reason);
  process.exit(0);
});

interface HookInput {
  tool_name: string;
  tool_input: {
    command?: string;
    description?: string;
    [key: string]: unknown;
  };
  session_id?: string;
}

// Kill switch (ISC-A-14: bevarad)
if (process.env.DISABLE_SECURITY_VALIDATOR === '1') {
  process.exit(0);
}

// Read stdin (hook input). E8 (Sprint 5): explicit fail-safe — bad input fails open.
let input: HookInput;
try {
  input = JSON.parse(readFileSync('/dev/stdin', 'utf-8'));
} catch (e) {
  process.stderr.write(`security-validator: malformed stdin, failing open: ${e}\n`);
  process.exit(0);
}

// Sektion 6.1.C: Coverage-utvidgning till Bash + Write + Edit + MultiEdit (warn-only 14d).
const COVERED_TOOLS = ['Bash', 'Write', 'Edit', 'MultiEdit'];
if (!input || !COVERED_TOOLS.includes(input.tool_name)) {
  process.exit(0);
}

// Bash kräver command, andra tools skickas vidare till RulesInspector
if (input.tool_name === 'Bash' && !input.tool_input?.command) {
  process.exit(0);
}

const ctx: InspectionContext = {
  sessionId:
    input.session_id ||
    process.env.CLAUDE_SESSION_ID ||
    `s${Date.now()}-${process.pid}`,
  toolName: input.tool_name,
  toolInput: input.tool_input,
};

const pipeline = new InspectorPipeline([
  createPatternInspector(),
  createEgressInspector(),
  createRulesInspector(),
]);

// Pipeline.run() är async men PatternInspector är sync — vi kan await direkt
pipeline
  .run(ctx)
  .then((result) => {
    switch (result.action) {
      case 'deny':
        // Match v1: stderr-message + exit 2
        process.stderr.write(`${result.reason}\n`);
        process.exit(2);
      case 'warn':
        // PatternInspector skriver redan stderr själv vid warn — ingen extra output här
        process.exit(0);
      case 'require_approval':
        // PatternInspector returnerar inte require_approval idag, men
        // framtida inspectors (RulesInspector) kan göra det
        process.stderr.write(`⚠️ ${result.reason} (approval required)\n`);
        process.exit(0);
      case 'allow':
      default:
        process.exit(0);
    }
  })
  .catch((error) => {
    logHookFailure('security-validator', error);
    process.exit(0);
  });
