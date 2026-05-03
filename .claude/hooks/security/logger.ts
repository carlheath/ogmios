/**
 * security/logger.ts — Security event logging
 *
 * Skriver structured events till `~/.claude/memory/learnings/security-events.jsonl`
 * (konsistent med övriga learnings-filer i Carls system) OCH emittar via
 * observability-transport (`security.event.{block,warn,allow}`).
 *
 * Konsumeras av:
 * - synthesize-learnings CLI for weekly report
 * - Manuell debug-läsning vid incident-analys
 *
 * GRACEFUL FAILURE: alla skrivningar sväljs tyst. Säkerhets-pipeline får
 * aldrig avbryta tool-call-flödet pga loggnings-fel.
 */

import { appendFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { appendEvent } from '../utils/observability-transport';
import { rotateIfNeeded } from '../utils/log-rotation';

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const LEARNINGS_DIR = join(PAI_DIR, 'memory', 'learnings');
const SECURITY_EVENTS_FILE = join(LEARNINGS_DIR, 'security-events.jsonl');

export interface SecurityEvent {
  timestamp: string;
  sessionId: string;
  eventType: 'block' | 'allow' | 'warn' | 'require_approval' | 'alert';
  inspector: string;
  tool: string;
  target: string;              // Truncated tool input (kommando eller fil-path)
  reason: string;
  findingId?: string;
  actionTaken: string;
}

/**
 * Loggar ett security-event till JSONL + observability-bus.
 * Idempotent på fil-skapning. Failsafe.
 */
export function logSecurityEvent(event: SecurityEvent): void {
  try {
    if (!existsSync(LEARNINGS_DIR)) {
      mkdirSync(LEARNINGS_DIR, { recursive: true });
    }

    // Roterar vid 10MB
    rotateIfNeeded(SECURITY_EVENTS_FILE);

    appendFileSync(SECURITY_EVENTS_FILE, JSON.stringify(event) + '\n');

    // Emit till observability-bus med matchande typ
    const eventType =
      event.eventType === 'block'
        ? 'security.event.block'
        : event.eventType === 'warn'
        ? 'security.event.warn'
        : event.eventType === 'allow'
        ? 'security.event.allow'
        : 'security.event.alert';

    appendEvent(eventType, {
      inspector: event.inspector,
      tool: event.tool,
      target: event.target,
      reason: event.reason,
      finding_id: event.findingId,
    }, 'security-pipeline');
  } catch {
    // Tyst — säkerhets-pipeline får aldrig avbryta pga logging-fel
  }
}

/**
 * Helper: truncate tool-input to safe length for logging.
 * Never log >500 chars of command/path (may contain sensitive data).
 */
export function truncateTarget(input: unknown, maxLen: number = 200): string {
  try {
    const str = typeof input === 'string' ? input : JSON.stringify(input);
    return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
  } catch {
    return '<unprintable>';
  }
}
