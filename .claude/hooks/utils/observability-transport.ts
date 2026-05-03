/**
 * observability-transport.ts — Event-bus för Ogmios hooks
 *
 * Strategisk första-implementation. Förutsätts av minst 4 andra sektioner:
 * - Sektion 1.4 CapabilityAudit-hook (loggar Skill+Task-anrop)
 * - Sektion 4.13 DelegationGuard-nudges (event-baserad rapport)
 * - Sektion 5.1 TELOS-relevans-injector (events.jsonl för read-tracking)
 * - Sektion 6.4 Audit-logg (security-events via samma bus)
 *
 * Inspirerad av Miesslers PAI v5.0.0 observability-transport.ts MEN anpassad:
 * - Ingen Cloudflare KV (Carl har Coolify, ej CF)
 * - Använder ~/.claude/state/ istället för ~/.claude/PAI/MEMORY/STATE/
 * - Carls `utils/` istället för Miesslers `lib/`
 * - Enklare API: bara appendEvent() + writeSessionState() + readSessionState()
 *
 * EXPORTERAR:
 *   appendEvent(type, fields)      — append-only events.jsonl
 *   writeSessionState(sessionId, state)  — session-scoped JSON
 *   readSessionState(sessionId)    — läsa session-state
 *   getEventsPath() / getStateDir() — sökvägar (för andra hooks)
 *
 * EVENT-FORMAT (line-delimited JSON):
 *   { timestamp, session_id, source, type, ...fields }
 *
 * TYP-HIERARKI (dot-notation):
 *   mode.classified         — prompt-processor klassar mode
 *   tier.classified         — prompt-processor klassar tier (Sektion 1.8)
 *   capability.invoked      — Skill/Task-anrop (Sektion 1.4)
 *   capability.audit        — VERIFY-fas-audit (Sektion 1.4b)
 *   agent.invoked           — Task-anrop till agent (DelegationGuard)
 *   agent.nudged            — DelegationGuard nudge mot specialist
 *   skill.invoked           — Skill-anrop (SkillGuard)
 *   skill.blocked           — SkillGuard block (placeholder/missing)
 *   security.event.block    — security-pipeline block (Sektion 6)
 *   security.event.warn     — security-pipeline warn
 *   security.event.allow    — security-pipeline allow
 *   signal.captured         — signal-capture-hook detected signal
 *   entity.candidate        — signal-capture entity-mining (Sektion 2.6)
 *   rating.captured         — RatingCapture explicit rating
 *   voice.sent              — voice-curl till localhost:8888
 *   session.started         — initialize-pai-session
 *   session.stopped         — stop-hook
 *   compaction.pre          — context-compression-hook
 *   compaction.post         — post-compact-validator
 *   telos.read              — TELOS-fil läst (Sektion 5)
 *
 * GRACEFUL FAILURE:
 *   Alla skriv-fel sväljs tyst. Event-stream ska aldrig avbryta hook-execution.
 */

import { appendFileSync, writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

// ─── Konfiguration ───

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const STATE_DIR = join(PAI_DIR, 'state');
const EVENTS_FILE = join(STATE_DIR, 'events.jsonl');

// Säkerställ att state-mappen finns. Idempotent.
function ensureStateDir(): void {
  try {
    if (!existsSync(STATE_DIR)) {
      mkdirSync(STATE_DIR, { recursive: true });
    }
  } catch {
    // Tyst — om vi inte kan skapa mappen, andra anrop kommer att fail-open
  }
}

// ─── Event-format ───

export interface OgmiosEvent {
  timestamp: string;       // ISO-8601 UTC
  session_id: string;      // CLAUDE_SESSION_ID eller fallback
  source: string;          // hook-namn eller komponent
  type: string;            // dot-notation typ-hierarki
  [field: string]: unknown;  // typ-specifika fält
}

// ─── Public API ───

/**
 * Append en typed event till events.jsonl.
 * Failsafe: skriv-fel sväljs.
 *
 * @param type    Dot-notation typ (t.ex. "mode.classified", "capability.invoked")
 * @param fields  Typ-specifika fält. timestamp/session_id/source läggs auto.
 * @param source  Komponent-namn. Defaultar till caller-stack om möjligt.
 */
export function appendEvent(
  type: string,
  fields: Record<string, unknown> = {},
  source: string = 'unknown'
): void {
  try {
    ensureStateDir();

    const event: OgmiosEvent = {
      timestamp: new Date().toISOString(),
      session_id:
        (process.env.CLAUDE_SESSION_ID as string) ||
        `s${Date.now()}-${process.pid}`,
      source,
      type,
      ...fields,
    };

    appendFileSync(EVENTS_FILE, JSON.stringify(event) + '\n');
  } catch {
    // Tyst — event-stream får aldrig blockera hook-execution
  }
}

/**
 * Skriv session-scoped state till ~/.claude/state/{session-id}.json.
 * Används för cross-hook state-share inom session.
 *
 * @param sessionId  Session-id (oftast CLAUDE_SESSION_ID)
 * @param state      Stat-objekt. Slås ihop med eventuell befintlig state via shallow merge.
 */
export function writeSessionState(
  sessionId: string,
  state: Record<string, unknown>
): void {
  try {
    ensureStateDir();
    const filePath = join(STATE_DIR, `${sessionId}.json`);

    let existing: Record<string, unknown> = {};
    if (existsSync(filePath)) {
      try {
        existing = JSON.parse(readFileSync(filePath, 'utf-8'));
      } catch {
        // Korrupt fil — överskriv
      }
    }

    const merged = { ...existing, ...state, updated: new Date().toISOString() };
    writeFileSync(filePath, JSON.stringify(merged, null, 2));
  } catch {
    // Tyst
  }
}

/**
 * Läsa session-state från ~/.claude/state/{session-id}.json.
 * Returnerar {} om filen saknas eller är korrupt.
 */
export function readSessionState(sessionId: string): Record<string, unknown> {
  try {
    const filePath = join(STATE_DIR, `${sessionId}.json`);
    if (!existsSync(filePath)) return {};
    return JSON.parse(readFileSync(filePath, 'utf-8'));
  } catch {
    return {};
  }
}

/**
 * Sökväg till events.jsonl. Används av andra hooks som behöver läsa stream.
 */
export function getEventsPath(): string {
  return EVENTS_FILE;
}

/**
 * Sökväg till state-mappen.
 */
export function getStateDir(): string {
  return STATE_DIR;
}

// ─── CLI-mode (för debug) ───

// När kallad direkt med `bun observability-transport.ts <type> [fält...]`,
// skicka ett event. Användbart för manuell testning.
if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: bun observability-transport.ts <type> [key=value...]');
    console.log(`State dir: ${STATE_DIR}`);
    console.log(`Events file: ${EVENTS_FILE}`);
    process.exit(0);
  }

  const type = args[0];
  const fields: Record<string, string> = {};
  for (const arg of args.slice(1)) {
    const eq = arg.indexOf('=');
    if (eq > 0) {
      fields[arg.slice(0, eq)] = arg.slice(eq + 1);
    }
  }

  appendEvent(type, fields, 'cli-debug');
  console.log(`Event emitted: ${type}`);
  console.log(`To events.jsonl: ${EVENTS_FILE}`);
}
