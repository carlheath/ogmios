/**
 * RulesInspector — Validera tool-anrop mot policy från behaviour.md
 *
 * Sektion 6.1.B i PAI 5.0-uppgradering. Lättviktig initial-implementation.
 * Checks tool usage against concrete rules. Extends over time as
 * patterns blir tydliga.
 *
 * INITIAL REGLER:
 * - Aldrig commit till git utan `git remote -v`-verifiering (warn vid git push)
 * - Aldrig Write/Edit i `~/.ssh/`, `~/.aws/`, `.env`-filer (block)
 * - Never Bash that modifies ~/.claude/.env directly (warn)
 *
 * BEHAVIOR: warn-only for commit policy, block for credential paths.
 */

import type { Inspector, InspectionContext, InspectionResult } from '../types';
import { ALLOW } from '../types';

const CREDENTIAL_PATHS: RegExp[] = [
  /~\/\.ssh\/[^/]+$/,
  /~\/\.aws\/credentials/,
  /\/\.env(\.local|\.production)?$/,
  /id_(rsa|ed25519|dsa|ecdsa)$/,
];

const PROTECTED_FILE_OPS_TOOLS = ['Write', 'Edit', 'MultiEdit'];

export function createRulesInspector(): Inspector {
  return {
    name: 'RulesInspector',
    priority: 70,

    inspect(ctx: InspectionContext): InspectionResult {
      const obj = (typeof ctx.toolInput === 'object' && ctx.toolInput !== null)
        ? ctx.toolInput as Record<string, unknown>
        : {};

      // Regel 1: Block credential-path-skrivning
      if (PROTECTED_FILE_OPS_TOOLS.includes(ctx.toolName)) {
        const path = String(obj.file_path || '');
        for (const pat of CREDENTIAL_PATHS) {
          if (pat.test(path)) {
            return {
              action: 'deny',
              reason: `🛡️ Skrivning till credential-path blockerad: ${path}`,
              findingId: 'credential-path-write',
            };
          }
        }
      }

      // Regel 2: Warn vid git push utan föregående remote-check
      if (ctx.toolName === 'Bash') {
        const cmd = String(obj.command || '');
        if (/^\s*git\s+push\b/.test(cmd) && !/git\s+remote\s+-v/.test(cmd)) {
          return {
            action: 'warn',
            reason: `🔍 git push utan git remote -v-verifiering — bekräfta destination`,
            findingId: 'git-push-no-remote-check',
          };
        }

        // Regel 3: Warn vid direkt redigering av .env via Bash (sed/awk/cat >)
        if (/(?:sed|awk|>>?)\s+[^|]*\.env\b/.test(cmd)) {
          return {
            action: 'warn',
            reason: '🔍 Bash modification of .env detected — use Edit tool for safer diff',
            findingId: 'bash-modify-env',
          };
        }
      }

      return ALLOW;
    },
  };
}
