#!/usr/bin/env bun
/**
 * SkillGuard.hook.ts — Block placeholder & invalid Skill invocations (PreToolUse)
 *
 * PURPOSE
 * Two failure modes have been documented in production transcripts:
 *
 *   1. Placeholder leakage. The model literally invokes Skill with name="name"
 *      or "name-or-none" — symptom of voice-marker template bleeding into a
 *      tool call. F1.1 in 20260429 Systemgenomgang kritisk: 1064 hits per 7d.
 *
 *   2. Stale or hallucinated skill names. The model invokes a skill that does
 *      not exist on disk (rename, deletion, or pure hallucination). F1.2.
 *
 * This hook is the deterministic enforcement layer. Adapted from Daniel
 * Miessler PAI v4.0.3 SkillGuard.hook.ts (which targets the keybindings-help
 * position-bias bug). Carl's variant is broader: placeholder + registry check.
 *
 * BEHAVIOUR
 * - Placeholder name → block with explicit reason
 * - Empty / missing name → block
 * - Plugin-namespaced (plugin:skill) → pass (cannot validate locally)
 * - Skill present in ~/.claude/skills/ → pass
 * - Skill present in known-builtin list → pass
 * - Otherwise → emit warning system-reminder, but pass (fail-open on unknown
 *   so we never block a legitimate built-in or plugin skill we don't know)
 *
 * TRIGGER: PreToolUse (matcher: Skill)
 * KILL SWITCH: DISABLE_SKILL_GUARD=1
 * EXIT CODE: always 0 (decision conveyed via JSON on stdout per Anthropic spec)
 */

import { readdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { logHookFailure } from './utils/safe-run.ts';

if (process.env.DISABLE_SKILL_GUARD === '1') {
  process.exit(0);
}

interface HookInput {
  tool_name: string;
  tool_input: {
    skill?: string;
    args?: string;
  };
}

const PLACEHOLDER_PATTERNS: RegExp[] = [
  /^name(-or-none)?$/i,
  /^skill[-_]?name$/i,
  /^skill$/i,
  /^<.+>$/,
  /^\{\{.+\}\}$/,
  /^\[.+\]$/,
  /^my-?skill$/i,
  /^the-?skill$/i,
  /^none$/i,
  /^null$/i,
  /^undefined$/i,
];

const BUILTIN_SKILLS = new Set([
  'update-config',
  'keybindings-help',
  'simplify',
  'fewer-permission-prompts',
  'loop',
  'schedule',
  'claude-api',
  'init',
  'review',
  'security-review',
]);

function getDiskRegistry(): Set<string> {
  const skillsDir = join(process.env.PAI_DIR || join(homedir(), '.claude'), 'skills');
  try {
    return new Set(
      readdirSync(skillsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name.toLowerCase())
    );
  } catch {
    return new Set();
  }
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function findClosest(target: string, registry: Iterable<string>): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const name of registry) {
    const d = levenshtein(target, name);
    if (d < bestDist && d <= 3) {
      best = name;
      bestDist = d;
    }
  }
  return best;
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

function emitBlock(reason: string): never {
  console.log(JSON.stringify({ decision: 'block', reason }));
  process.exit(0);
}

function emitWarn(message: string): void {
  console.log(`<system-reminder>SkillGuard: ${message}</system-reminder>`);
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

  if (data.tool_name !== 'Skill') process.exit(0);

  const requested = (data.tool_input?.skill ?? '').trim();
  if (!requested) {
    emitBlock(
      'SkillGuard: Skill called without a name. Specify the exact skill name from ~/.claude/skills/, ' +
      'or skip the Skill call and answer directly.'
    );
  }

  const skill = requested.toLowerCase();

  // Allow plugin-namespaced skills (cannot validate against local registry)
  if (skill.includes(':')) process.exit(0);

  // Block obvious placeholders
  for (const pat of PLACEHOLDER_PATTERNS) {
    if (pat.test(skill)) {
      emitBlock(
        `SkillGuard: "${requested}" is a placeholder, not a real skill. ` +
        `This is the documented voice-marker leakage (F1.1). ` +
        `Either invoke a real skill from ~/.claude/skills/, or skip the Skill call. ` +
        `The COMPLETED line should read "[SKILL: none]" if no skill was used, never "[SKILL: name]" or "[SKILL: name-or-none]".`
      );
    }
  }

  // Validate against registry (disk + built-ins)
  const disk = getDiskRegistry();
  const known = new Set([...disk, ...BUILTIN_SKILLS]);

  if (known.size === 0) process.exit(0); // can't validate; fail-open

  if (!known.has(skill)) {
    const closest = findClosest(skill, known);
    const suggestion = closest
      ? ` Did you mean "${closest}"?`
      : ' Run `ls ~/.claude/skills/` to see valid names.';
    // Warn but allow — could be a built-in we don't know about, or plugin without prefix
    emitWarn(
      `"${requested}" is not in the local skill registry.${suggestion} ` +
      `If this is a built-in or plugin skill, ignore this warning. ` +
      `If it was a typo, retry with the correct name.`
    );
  }

  process.exit(0);
}

main().catch((error) => {
  logHookFailure('SkillGuard', error);
  process.exit(0); // fail-open
});
