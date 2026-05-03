#!/usr/bin/env bun
/**
 * StopFailure Hook - Triggered when a turn ends due to API error
 *
 * Logs API failures (rate limits, auth errors, server errors) to
 * a JSONL file for tracking and pattern detection.
 */

import { appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface HookInput {
  session_id: string;
  transcript_path: string;
  hook_event_name: string;
  reason?: string;
}

interface FailureEntry {
  timestamp: string;
  session_id: string;
  reason: string;
  error_type: string;
}

function classifyError(reason: string): string {
  const r = reason.toLowerCase();
  if (r.includes('rate') || r.includes('429') || r.includes('throttl')) return 'rate_limit';
  if (r.includes('auth') || r.includes('401') || r.includes('403') || r.includes('key')) return 'auth';
  if (r.includes('500') || r.includes('502') || r.includes('503') || r.includes('server')) return 'server_error';
  if (r.includes('timeout') || r.includes('timed out')) return 'timeout';
  if (r.includes('billing') || r.includes('quota')) return 'billing';
  if (r.includes('overload')) return 'overloaded';
  return 'unknown';
}

async function main() {
  let hookInput: HookInput | null = null;

  try {
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();
    let input = '';

    const timeout = new Promise<void>(resolve => setTimeout(resolve, 500));
    const read = (async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        input += decoder.decode(value, { stream: true });
      }
    })();

    await Promise.race([read, timeout]);
    if (input.trim()) {
      hookInput = JSON.parse(input) as HookInput;
    }
  } catch {
    // Silently handle input errors
  }

  const reason = hookInput?.reason || 'unknown';
  const entry: FailureEntry = {
    timestamp: new Date().toISOString(),
    session_id: hookInput?.session_id || 'unknown',
    reason: reason,
    error_type: classifyError(reason),
  };

  // Write to JSONL log
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  const logDir = join(paiDir, 'memory', 'learnings');

  try {
    mkdirSync(logDir, { recursive: true });
    const logPath = join(logDir, 'api-failures.jsonl');
    appendFileSync(logPath, JSON.stringify(entry) + '\n');
    console.error(`[stop-failure-logger] Logged ${entry.error_type}: ${reason}`);
  } catch {
    console.error('[stop-failure-logger] Failed to write log');
  }

  process.exit(0);
}

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('stop-failure-logger', error);
  process.exit(0);
});
