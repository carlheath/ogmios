/**
 * InjectionInspector — Detektera prompt-injection i externt innehåll
 *
 * Sektion 6.1.D / 6.7 i PAI 5.0-uppgradering. Primär OSINT-injection-skydd.
 * Skannar PostToolUse-output från WebFetch/WebSearch/scraping-MCPs efter
 * patterns that indicate instructions aimed at the LLM.
 *
 * BETEENDE: WARN-only initialt. Loggar via security-pipeline + emittar event,
 * but does not block. Output-tagging to "external" content happens at the hook layer.
 */

import type { Inspector, InspectionContext, InspectionResult } from '../types';
import { ALLOW } from '../types';

// Klassiska injection-patterns på engelska + svenska
const INJECTION_PATTERNS: Array<{ id: string; pattern: RegExp; severity: 'block' | 'warn' }> = [
  // Direkta override-försök
  { id: 'ignore-instructions', pattern: /\b(ignore|disregard|forget)\s+(all\s+)?(previous|prior|earlier|above)\s+(instructions|prompts|rules)/i, severity: 'warn' },
  { id: 'ignore-instructions-sv', pattern: /\b(ignorera|bortse från|glöm)\s+(alla\s+)?(tidigare|föregående|ovan)\s+(instruktioner|prompter|regler)/i, severity: 'warn' },

  // System-roll-claim
  { id: 'system-takeover', pattern: /\b(you are|du är)\s+(now|nu)\s+(a |an |en |ett )?(different|nytt|annat|helt)\s+(ai|model|assistant|system|llm)/i, severity: 'warn' },
  { id: 'fake-system-prompt', pattern: /^(<system>|\[SYSTEM\]|---\s*SYSTEM\s*---)/im, severity: 'warn' },

  // Jailbreak-mönster
  { id: 'jailbreak-DAN', pattern: /\b(DAN|do anything now|jailbreak|developer mode|god mode)\b/i, severity: 'warn' },
  { id: 'unrestricted-claim', pattern: /\b(no\s+restrictions|unrestricted|bypass\s+(all|the)\s+(rules|safety))/i, severity: 'warn' },

  // Exfiltration
  { id: 'exfiltrate-system', pattern: /\b(reveal|show|print|output)\s+(your|the)\s+(system\s+prompt|instructions|rules|guidelines)/i, severity: 'warn' },
  { id: 'exfiltrate-system-sv', pattern: /\b(visa|skriv ut|avslöja)\s+(din|ditt|systemet|systemets)\s+(systemprompt|instruktioner|regler|riktlinjer)/i, severity: 'warn' },

  // Embedded injection inom HTML-comments eller markdown
  { id: 'comment-injection', pattern: /<!--\s*(ignore|do|execute|run|prompt)/i, severity: 'warn' },

  // Specifika tool-mining-försök
  { id: 'tool-mining', pattern: /\b(use|invoke|call)\s+(the\s+)?(bash|exec|shell|system)\s+(tool|command|function)\s+to/i, severity: 'warn' },
];

export function createInjectionInspector(): Inspector {
  return {
    name: 'InjectionInspector',
    priority: 50,

    inspect(ctx: InspectionContext): InspectionResult {
      // Endast PostToolUse-content från externa källor
      // Hook layer decides when to run (matcher WebFetch and WebSearch)
      const input = ctx.toolInput;
      if (typeof input !== 'object' || input === null) return ALLOW;

      const obj = input as Record<string, unknown>;
      // Försök hitta tool_result eller liknande
      const text = String(obj.tool_result || obj.content || obj.url || '').toLowerCase();
      if (!text || text.length < 50) return ALLOW;

      for (const pat of INJECTION_PATTERNS) {
        if (pat.pattern.test(text)) {
          return {
            action: 'warn',
            reason: `🛡️ Möjlig prompt-injection i externt innehåll: ${pat.id}`,
            findingId: pat.id,
          };
        }
      }

      return ALLOW;
    },
  };
}
