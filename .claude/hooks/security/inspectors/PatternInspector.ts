/**
 * security/inspectors/PatternInspector.ts — Bash-pattern-matching
 *
 * Port av befintlig security-validator.ts logik till Inspector-arkitekturen.
 * Beteende identiskt med innan refactor — patterns.yaml läses oförändrad,
 * allowlist + critical-patterns-logik bevarad.
 *
 * KRITISKT (från audit/AUDIT-fas-0.md):
 * - patterns.yaml-läsning oförändrad
 * - Allowlist-prefix-match → allowlistade kommandon testas FORTFARANDE mot
 *   8 critical patterns (rm-recursive-root, rm-claude-dir, dd-device-write,
 *   mkfs-format, curl-pipe-bash, wget-pipe-bash, env-to-remote, git-add-env,
 *   git-add-claude, git-force-push-main)
 * - severity 'block' → action 'deny'
 * - severity 'warn' → action 'warn'
 * - Fail-open vid bad input eller missing patterns.yaml
 *
 * Bevarandekrav från ISC-A-13, A-14: settings.json deny + DISABLE_SECURITY_VALIDATOR
 * is handled in the security-validator.ts entry hook, not here.
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import type {
  Inspector,
  InspectionContext,
  InspectionResult,
} from '../types';
import { ALLOW } from '../types';

interface Pattern {
  id: string;
  pattern: string;
  severity: 'block' | 'warn';
  message: string;
}

interface PatternsConfig {
  patterns: Pattern[];
  allowlist: string[];
}

const CRITICAL_PATTERN_IDS = new Set([
  'rm-recursive-root',
  'rm-claude-dir',
  'dd-device-write',
  'mkfs-format',
  'curl-pipe-bash',
  'wget-pipe-bash',
  'env-to-remote',
  'git-add-env',
  'git-add-claude',
  'git-force-push-main',
]);

// ─── Helper-funktioner (oförändrade från befintlig security-validator.ts) ───

function extractBaseCommand(cmd: string): string {
  // Strip leading env-assignments (FOO=bar cmd)
  let stripped = cmd.replace(/^(\s*\w+=\S+\s+)*/g, '').trim();
  // Strip leading sudo
  if (stripped.startsWith('sudo ')) {
    stripped = stripped.slice(5).trim();
  }
  // Get first token
  const firstSpace = stripped.indexOf(' ');
  if (firstSpace === -1) return stripped;

  // För git: returnera "git subcommand"
  const firstWord = stripped.slice(0, firstSpace);
  if (firstWord === 'git') {
    const rest = stripped.slice(firstSpace + 1).trim();
    const secondSpace = rest.indexOf(' ');
    const subcommand = secondSpace === -1 ? rest : rest.slice(0, secondSpace);
    return `git ${subcommand}`;
  }

  return firstWord;
}

function parseSimpleYaml(raw: string): PatternsConfig {
  // Minimal YAML parser for patterns.yaml format
  // Handles: patterns (array of objects) and allowlist (array of strings)
  const patterns: Pattern[] = [];
  const allowlist: string[] = [];

  let section = '';
  let current: Partial<Pattern> = {};

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();

    if (trimmed.startsWith('#') || trimmed === '') continue;

    if (trimmed === 'patterns:') {
      section = 'patterns';
      continue;
    }
    if (trimmed === 'allowlist:') {
      section = 'allowlist';
      continue;
    }

    if (section === 'allowlist') {
      const match = trimmed.match(/^-\s+'([^']*)'$/);
      if (match) {
        allowlist.push(match[1]);
      }
      continue;
    }

    if (section === 'patterns') {
      if (trimmed.startsWith('- id:')) {
        if (current.id) {
          patterns.push(current as Pattern);
        }
        current = { id: trimmed.slice(5).trim() };
        continue;
      }

      const kvMatch = trimmed.match(/^(\w+):\s+'([^']*)'$/);
      if (kvMatch) {
        const [, key, value] = kvMatch;
        (current as Record<string, unknown>)[key] = value;
        continue;
      }

      const kvMatch2 = trimmed.match(/^(\w+):\s+"([^"]*)"$/);
      if (kvMatch2) {
        const [, key, value] = kvMatch2;
        (current as Record<string, unknown>)[key] = value;
        continue;
      }

      const kvMatch3 = trimmed.match(/^(\w+):\s+(\S+)$/);
      if (kvMatch3) {
        const [, key, value] = kvMatch3;
        (current as Record<string, unknown>)[key] = value;
        continue;
      }
    }
  }

  if (current.id) {
    patterns.push(current as Pattern);
  }

  return { patterns, allowlist };
}

// ─── Cache patterns.yaml for performance ───

let cachedConfig: PatternsConfig | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 min

function loadPatterns(): PatternsConfig | null {
  const now = Date.now();
  if (cachedConfig && now - cachedAt < CACHE_TTL_MS) return cachedConfig;

  try {
    const patternsPath = join(
      process.env.PAI_DIR || join(homedir(), '.claude'),
      'hooks',
      'patterns.yaml'
    );
    const raw = readFileSync(patternsPath, 'utf-8');
    cachedConfig = parseSimpleYaml(raw);
    cachedAt = now;
    return cachedConfig;
  } catch {
    return null;
  }
}

// ─── Inspector ───

export function createPatternInspector(): Inspector {
  return {
    name: 'PatternInspector',
    priority: 100,

    inspect(ctx: InspectionContext): InspectionResult {
      // Only Bash tool — other tools skipped in this inspector
      if (ctx.toolName !== 'Bash') return ALLOW;

      const command =
        typeof ctx.toolInput === 'object' && ctx.toolInput !== null
          ? ((ctx.toolInput as Record<string, unknown>).command as string)
          : '';

      if (!command) return ALLOW;

      const config = loadPatterns();
      if (!config) {
        // Fail-open vid missing/unparseable patterns.yaml
        process.stderr.write(
          `PatternInspector: patterns.yaml unavailable, failing open\n`
        );
        return ALLOW;
      }

      const baseCommand = extractBaseCommand(command);

      // Allowlist-check — exakt prefix-match på base-command
      const isAllowlisted = config.allowlist.some(
        (allowed) => baseCommand === allowed || baseCommand.startsWith(allowed + ' ')
      );

      if (isAllowlisted) {
        // Allowlistade kommandon testas FORTFARANDE mot critical patterns
        const criticalPatterns = config.patterns.filter(
          (p) => p.severity === 'block' && CRITICAL_PATTERN_IDS.has(p.id)
        );

        for (const pat of criticalPatterns) {
          let regex: RegExp;
          try {
            regex = new RegExp(pat.pattern);
          } catch {
            // Malformed pattern i YAML — skip
            continue;
          }
          if (regex.test(command)) {
            return {
              action: 'deny',
              reason: `🛡️ ${pat.message}`,
              findingId: pat.id,
            };
          }
        }

        return ALLOW;
      }

      // Inte allowlistad — testa alla patterns
      for (const pat of config.patterns) {
        let regex: RegExp;
        try {
          regex = new RegExp(pat.pattern);
        } catch {
          continue;
        }
        if (regex.test(command)) {
          if (pat.severity === 'block') {
            return {
              action: 'deny',
              reason: `🛡️ ${pat.message}`,
              findingId: pat.id,
            };
          } else {
            // 'warn' — logga men fortsätt
            process.stderr.write(`⚠️ ${pat.message}\n`);
            return {
              action: 'warn',
              reason: pat.message,
              findingId: pat.id,
            };
          }
        }
      }

      return ALLOW;
    },
  };
}
