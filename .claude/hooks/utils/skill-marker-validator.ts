/**
 * skill-marker-validator.ts
 *
 * Post-validation for the COMPLETED [SKILL:xxx] marker found at session end.
 * Complements SkillGuard.hook.ts (pre-validation on Skill tool calls).
 *
 * Sprint 2 / A2 in 20260429 Systemgenomgang kritisk. F1.1 metric:
 * voice-marker placeholder leakage was 1064/7d. We log every leakage to
 * skill-marker-failures.jsonl so the rate becomes measurable over 7d.
 *
 * Behaviour:
 * - Parse [SKILL:xxx] (with or without spaces) from completion text
 * - Classify as: ok | placeholder | unknown | missing
 * - Log non-ok cases to ~/.claude/memory/learnings/skill-marker-failures.jsonl
 *
 * Pure function — never throws, never modifies caller state.
 */

import { appendFileSync, mkdirSync, readdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

export type MarkerStatus = 'ok' | 'placeholder' | 'unknown' | 'missing';

export interface MarkerValidation {
  status: MarkerStatus;
  raw: string | null;
  skill: string | null;
}

const PLACEHOLDER_RE = /^(name(-or-none)?|skill[-_]?name|skill|none|null|undefined|<.+>|\{\{.+\}\}|\[.+\])$/i;

const BUILTIN_SKILLS = new Set([
  'update-config', 'keybindings-help', 'simplify', 'fewer-permission-prompts',
  'loop', 'schedule', 'claude-api', 'init', 'review', 'security-review',
]);

function getDiskRegistry(): Set<string> {
  const skillsDir = join(process.env.PAI_DIR || join(homedir(), '.claude'), 'skills');
  try {
    return new Set(
      readdirSync(skillsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name.toLowerCase())
    );
  } catch {
    return new Set();
  }
}

export function parseSkillMarker(text: string): { raw: string | null; skill: string | null } {
  // Match [SKILL:xxx] or [SKILL: xxx] or [SKILL : xxx] (case insensitive)
  const match = text.match(/\[\s*SKILL\s*:\s*([^\]]*?)\s*\]/i);
  if (!match) return { raw: null, skill: null };
  const raw = match[1];
  const skill = raw.trim().toLowerCase();
  return { raw, skill: skill || null };
}

export function validateSkillMarker(text: string): MarkerValidation {
  const { raw, skill } = parseSkillMarker(text);

  // No marker at all
  if (skill === null) return { status: 'missing', raw, skill: null };

  // Treat literal "none" as ok (it is the canonical "no skill used" value)
  if (skill === 'none') return { status: 'ok', raw, skill };

  // Placeholder leak
  if (PLACEHOLDER_RE.test(skill)) return { status: 'placeholder', raw, skill };

  // Plugin-namespaced — treat as ok
  if (skill.includes(':')) return { status: 'ok', raw, skill };

  // Registry check
  const known = new Set([...getDiskRegistry(), ...BUILTIN_SKILLS]);
  if (known.has(skill)) return { status: 'ok', raw, skill };

  return { status: 'unknown', raw, skill };
}

export function logMarkerValidation(result: MarkerValidation, transcriptPath?: string): void {
  if (result.status === 'ok') return; // only log failures
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const logDir = join(paiDir, 'memory', 'learnings');
    mkdirSync(logDir, { recursive: true });
    appendFileSync(
      join(logDir, 'skill-marker-failures.jsonl'),
      JSON.stringify({
        timestamp: new Date().toISOString(),
        status: result.status,
        raw: result.raw,
        skill: result.skill,
        transcript: transcriptPath,
        session_id: process.env.CLAUDE_SESSION_ID,
      }) + '\n'
    );
  } catch {
    // Never fail on log write.
  }
}
