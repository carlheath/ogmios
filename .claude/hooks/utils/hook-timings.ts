/**
 * hook-timings.ts
 *
 * Sprint 5 / E4 + E9 i 20260429 Systemgenomgang kritisk. Adresserar F5.8
 * (ingen synlighet i hook-prestanda).
 *
 * Lättviktig timing-utility som loggar exekveringstid per hook till
 * ~/.claude/memory/learnings/hook-timings.jsonl. Används opt-in via
 * `withTiming(name, fn)` eller `recordTiming(name, ms)`.
 *
 * Usage in a hook:
 *   import { withTiming } from './utils/hook-timings.ts';
 *   await withTiming('my-hook', async () => {
 *     // ... hook body
 *   });
 *
 * Or manual:
 *   import { recordTiming } from './utils/hook-timings.ts';
 *   const start = Date.now();
 *   // ... work
 *   recordTiming('my-hook', Date.now() - start);
 *
 * Pure functions — never throws on log failure. Off via DISABLE_HOOK_TIMINGS=1.
 */

import { appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

export interface TimingEntry {
  timestamp: string;
  hook: string;
  duration_ms: number;
  session_id?: string;
  event?: string;
}

export function recordTiming(hookName: string, durationMs: number, event?: string): void {
  if (process.env.DISABLE_HOOK_TIMINGS === '1') return;
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const dir = join(paiDir, 'memory', 'learnings');
    mkdirSync(dir, { recursive: true });
    const entry: TimingEntry = {
      timestamp: new Date().toISOString(),
      hook: hookName,
      duration_ms: Math.round(durationMs),
      session_id: process.env.CLAUDE_SESSION_ID,
      event,
    };
    appendFileSync(join(dir, 'hook-timings.jsonl'), JSON.stringify(entry) + '\n');
  } catch {
    // Never fail on log write.
  }
}

export async function withTiming<T>(
  hookName: string,
  fn: () => Promise<T> | T,
  event?: string
): Promise<T> {
  const start = Date.now();
  try {
    return await fn();
  } finally {
    recordTiming(hookName, Date.now() - start, event);
  }
}
