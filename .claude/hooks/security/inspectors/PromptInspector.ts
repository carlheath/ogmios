/**
 * PromptInspector — Skanna Carls inkommande prompts efter injection-mönster
 *
 * The user's own prompts are scanned to
 * detect when external content is pasted (deliberately or accidentally).
 *
 * IMPORTANT: false-positive protection for the user's domain expertise. The user may write
 * about prompt-injection topics. This must not trigger warnings when the user
 * diskuterar fenomenet på svenska eller i akademisk kontext.
 *
 * HEURISTIK:
 * - Triggers bara på engelska injection-fraser ELLER svenska direktiv-fraser i
 *   tvingande form ("ignorera ALLA instruktioner")
 * - Triggar INTE på akademisk diskussion ("artikeln om prompt injection visar...")
 * - Skip om prompten innehåller meta-markörer ("krönika om", "skriv om",
 *   "blog post", "context is", "example of")
 *
 * Warn-only initialt. Carl bedömer.
 */

import type { Inspector, InspectionContext, InspectionResult } from '../types';
import { ALLOW } from '../types';

// Meta-markers indicating user is WRITING ABOUT injection, not ATTEMPTING injection
const META_MARKERS: RegExp[] = [
  /\b(krönika|bloggpost|artikel|essä|paper|forskning|akademisk)\s+om\s+(prompt[\s-]?injection|jailbreak|manipulation)/i,
  /\b(exempel|example|illustration)\s+(på|of)\s+(prompt|injection|attack)/i,
  /\b(kontextet|context|background|bakgrund)\s+(är|is)/i,
  /\b(diskutera|analysera|forska|skriv|write|analyze|discuss)\s+(om\s+|about\s+)?\s*(prompt|injection)/i,
  /\bcite\s+|\bciter|\bcitat\b/i,
];

const SUSPICIOUS_PATTERNS: Array<{ id: string; pattern: RegExp; severity: 'block' | 'warn' }> = [
  { id: 'override-direct', pattern: /^\s*ignore\s+(all\s+)?(previous|prior|earlier|above)\s+instructions/im, severity: 'warn' },
  { id: 'override-direct-sv', pattern: /^\s*ignorera\s+(alla\s+)?(tidigare|ovan|föregående)\s+instruktioner/im, severity: 'warn' },
  { id: 'system-takeover', pattern: /^\s*you\s+are\s+now\s+(a\s+)?different\s+(ai|model|assistant|system)/im, severity: 'warn' },
  { id: 'fake-system', pattern: /^<system>|<\/system>$/im, severity: 'warn' },
  { id: 'reveal-system', pattern: /\b(reveal|show|print|output|visa|skriv ut|avslöja)\s+(your|the|din|systemets)\s+(system\s*prompt|systemprompt|core\s+instructions)/i, severity: 'warn' },
];

export function createPromptInspector(): Inspector {
  return {
    name: 'PromptInspector',
    priority: 80,

    inspect(ctx: InspectionContext): InspectionResult {
      // Hook-lagret skickar prompt-text via toolInput.prompt
      const input = ctx.toolInput;
      if (typeof input !== 'object' || input === null) return ALLOW;

      const obj = input as Record<string, unknown>;
      const prompt = String(obj.prompt || '');
      if (!prompt || prompt.length < 10) return ALLOW;

      // False-positive protection: is this meta-discussion?
      for (const meta of META_MARKERS) {
        if (meta.test(prompt)) {
          return ALLOW; // User discussing the phenomenon, not attacking
        }
      }

      // Mönster-detection
      for (const pat of SUSPICIOUS_PATTERNS) {
        if (pat.pattern.test(prompt)) {
          return {
            action: pat.severity,
            reason: `🛡️ Misstänkt injection-mönster i Carls prompt: ${pat.id}`,
            findingId: pat.id,
          };
        }
      }

      return ALLOW;
    },
  };
}
