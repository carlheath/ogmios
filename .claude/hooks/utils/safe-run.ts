/**
 * safe-run.ts
 *
 * Wraps a hook's main() with top-level error capture. If the hook crashes,
 * we log to ~/.claude/memory/learnings/hook-failures.jsonl, emit a brief
 * system-reminder so Claude is aware, and exit 0 so the session continues
 * (a hook crash should never kill the user's session).
 *
 * Usage:
 *   import { safeRun } from './utils/safe-run.ts';
 *   safeRun('load-core-context', async () => {
 *     // hook body
 *   });
 */

import { appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface HookFailure {
  timestamp: string;
  hook: string;
  message: string;
  stack?: string;
  session_id?: string;
}

export function logHookFailure(hookName: string, error: unknown): void {
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  const logDir = join(paiDir, 'memory', 'learnings');

  const entry: HookFailure = {
    timestamp: new Date().toISOString(),
    hook: hookName,
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    session_id: process.env.CLAUDE_SESSION_ID,
  };

  try {
    mkdirSync(logDir, { recursive: true });
    appendFileSync(
      join(logDir, 'hook-failures.jsonl'),
      JSON.stringify(entry) + '\n'
    );
  } catch {
    // Never fail on log write — that's how we got into this mess.
  }
}

export async function safeRun(
  hookName: string,
  body: () => Promise<void> | void
): Promise<void> {
  try {
    await body();
  } catch (error) {
    logHookFailure(hookName, error);
    // Brief system-reminder so Claude knows something failed.
    // Kept short to not pollute context on every crash.
    console.log(
      `<system-reminder>Hook "${hookName}" failed: ${error instanceof Error ? error.message : String(error)}. ` +
      `Logged to ~/.claude/memory/learnings/hook-failures.jsonl. Session continues.</system-reminder>`
    );
    // Always exit 0 — hook failures must not block the session.
    process.exit(0);
  }
}
