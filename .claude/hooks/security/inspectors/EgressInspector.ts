/**
 * EgressInspector — Scan Bash commands for outgoing network calls.
 *
 * Logs which domains Bash commands reach. Initial whitelist is minimal;
 * users calibrate manually based on their workflow.
 *
 * BEHAVIOR: WARN-only initially. Logs via security-pipeline-logger.
 * Block mode is deferred until empirical learning exists.
 */

import type { Inspector, InspectionContext, InspectionResult } from '../types';
import { ALLOW } from '../types';

// Initial whitelist — common APIs the system uses.
// Customise per user: add your own domains here, or move to a config file.
// Format: domain or domain.tld (matches as suffix).
const EGRESS_WHITELIST: string[] = [
  'github.com',
  'githubusercontent.com',
  'localhost',
  '127.0.0.1',
  // Common AI/API endpoints
  'api.anthropic.com',
  'generativelanguage.googleapis.com',
  'api.openai.com',
  'api.elevenlabs.io',
  'api.exa.ai',
  // Add your own infrastructure here
];

// Pattern for URL extraction from bash commands
const URL_PATTERNS = [
  /https?:\/\/([\w.-]+)/g,
  /(?:curl|wget|fetch)\s+(?:[^\s]*\s+)*([\w.-]+\.\w+)/g,
];

function extractDomains(cmd: string): string[] {
  const out: string[] = [];
  for (const pat of URL_PATTERNS) {
    let m;
    while ((m = pat.exec(cmd)) !== null) {
      out.push(m[1].toLowerCase());
    }
  }
  return [...new Set(out)];
}

function isWhitelisted(domain: string): boolean {
  for (const w of EGRESS_WHITELIST) {
    if (domain === w || domain.endsWith('.' + w)) return true;
  }
  return false;
}

export function createEgressInspector(): Inspector {
  return {
    name: 'EgressInspector',
    priority: 90, // before Pattern because less invasive

    inspect(ctx: InspectionContext): InspectionResult {
      if (ctx.toolName !== 'Bash') return ALLOW;

      const cmd = (typeof ctx.toolInput === 'object' && ctx.toolInput !== null)
        ? ((ctx.toolInput as Record<string, unknown>).command as string) || ''
        : '';

      if (!cmd) return ALLOW;

      const domains = extractDomains(cmd);
      if (domains.length === 0) return ALLOW;

      const unknown = domains.filter((d) => !isWhitelisted(d));
      if (unknown.length === 0) return ALLOW;

      // Warn on unknown domains — block mode deferred
      return {
        action: 'warn',
        reason: `🌐 Egress to unknown domain(s): ${unknown.join(', ')} — verify these are legitimate`,
        findingId: 'egress-unknown-domain',
      };
    },
  };
}
