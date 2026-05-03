/**
 * ElevenLabs Voice ID mappings for all agents and Ogmios
 *
 * This file provides a centralized location for voice mappings used by both
 * stop-hook.ts and subagent-stop-hook.ts
 */

export const AGENT_VOICE_IDS: Record<string, string> = {
  // Legacy phantom researchers (kept for backward compat — not in ~/.claude/agents/)
  'perplexity-researcher': 'EXAVITQu4vr4xnSDxMaL', // Sarah - American female, professional
  'claude-researcher': 'onwK4e9ZLuTAKqWW03F9', // Daniel - British male, mature
  'gemini-researcher': 'Xb7hH8MSUJpSbSDYk0k2', // Alice - British female, middle-aged
  researcher: 'EXAVITQu4vr4xnSDxMaL', // Generic fallback to Sarah

  // G5 (Sprint 5, 2026-04-30): Carls 7 faktiska researcher-agenter
  'academic-researcher': 'onwK4e9ZLuTAKqWW03F9', // Daniel - mature, academic gravitas
  'chronicle-researcher': 'XrExE9yKIg1WjnnlVkGX', // Matilda - mature writer voice
  'ml-researcher': 'EXAVITQu4vr4xnSDxMaL', // Sarah - professional
  'intelligence-researcher': 'onwK4e9ZLuTAKqWW03F9', // Daniel - mature, gravitas
  'person-researcher': 'EXAVITQu4vr4xnSDxMaL', // Sarah - professional
  'social-researcher': 'cgSgspJ2msm6clMCkdW9', // Jessica - young
  'ux-researcher': 'cgSgspJ2msm6clMCkdW9', // Jessica - young

  // Engineering & Technical
  pentester: 'nPczCjzI2devNBz1zQrb', // Brian - American male, middle-aged
  engineer: 'iP95p4xoKVk53GoZ742B', // Chris - American male, middle-aged
  'principal-engineer': 'cjVigY5qzO86Huf0OWal', // Eric - American male, middle-aged
  architect: 'bIHbv24MWmeRgasZH58o', // Will - American male, young

  // G5 (Sprint 5): Carls 3 engineer-agenter (infrastructural reserve sedan H5+C5)
  'code-engineer': 'iP95p4xoKVk53GoZ742B', // Chris - engineer voice
  'security-engineer': 'nPczCjzI2devNBz1zQrb', // Brian - pentester voice
  'test-engineer': 'iP95p4xoKVk53GoZ742B', // Chris - engineer voice

  // G5 (Sprint 5): Carls 3 processor-agenter
  'meeting-processor': 'XrExE9yKIg1WjnnlVkGX', // Matilda - structured writer
  'project-processor': 'XrExE9yKIg1WjnnlVkGX', // Matilda - structured writer
  'source-processor': 'XrExE9yKIg1WjnnlVkGX', // Matilda - structured writer

  // Creative
  designer: 'cgSgspJ2msm6clMCkdW9', // Jessica - American female, young
  artist: 'FGY2WhTYpPnrIDTdsKH5', // Laura - American female, sassy young
  writer: 'XrExE9yKIg1WjnnlVkGX', // Matilda - American female, mature

  // Ogmios (Main assistant)
  ogmios: 'JBFqnCBsd6RMkjVDRZzb', // George - British male, warm mature (English)
  'ogmios-english': 'JBFqnCBsd6RMkjVDRZzb', // George - British male, warm mature (English)
  'ogmios-swedish': '6eknYWL7D5Z4nRkDy15t', // Tommy Thunström - Swedish male (Swedish)
  'ogmios-sv': '6eknYWL7D5Z4nRkDy15t', // Tommy Thunström - Swedish male (Swedish)

  // Kai (legacy name for Ogmios)
  kai: 'JBFqnCBsd6RMkjVDRZzb', // George - British male, warm mature (English)
  'kai-sv': '6eknYWL7D5Z4nRkDy15t', // Tommy Thunström - Swedish male (Swedish)

  // Default fallback
  default: 'JBFqnCBsd6RMkjVDRZzb' // Default to Ogmios English (George)
};

/**
 * Detect if text is Swedish content (requires 3+ Swedish words, not just characters)
 * This prevents false positives from technical terms like "förståelse.ts"
 */
export function isSwedish(text: string): boolean {
  const hasSwedishChars = /[åäöÅÄÖ]/.test(text);
  if (!hasSwedishChars) return false;

  // Common Swedish words for detection
  const swedishWords = /\b(och|är|det|att|en|som|för|med|kan|jag|har|inte|till|på|om|från|den|var|av|så|men|de|ett)\b/gi;
  const matches = text.match(swedishWords);

  // Require 1+ Swedish word to be considered Swedish content (lowered from 3 to catch short messages)
  return matches !== null && matches.length >= 1;
}

/**
 * Convert Swedish/any text to English for voice output
 * Ogmios ALWAYS speaks English - this ensures voice messages are in English
 *
 * CRITICAL: Completion markers should ALWAYS be in English.
 * This function is a FALLBACK for when Swedish slips through.
 */
export function toEnglishForVoice(text: string): string {
  // If no Swedish characters (åäö), assume it's already English
  if (!/[åäöÅÄÖ]/.test(text)) return text;

  // Log warning - this should not happen if rules are followed
  console.error(`⚠️ Swedish text detected in voice output: "${text}"`);
  console.error(`⚠️ Completion markers should ALWAYS be in English!`);

  // Swedish text detected - convert to English based on detected action
  const lower = text.toLowerCase();

  // Match action verbs and return appropriate English phrase
  if (lower.includes('implement') || lower.includes('byggde') || lower.includes('byggt')) {
    return 'Implementation complete';
  }
  if (lower.includes('utforsk') || lower.includes('research') || lower.includes('undersök')) {
    return 'Research complete';
  }
  if (lower.includes('fix') || lower.includes('åtgärd') || lower.includes('rättade') || lower.includes('lagade')) {
    return 'Fix complete';
  }
  if (lower.includes('uppdater') || lower.includes('ändra')) {
    return 'Update complete';
  }
  if (lower.includes('analys')) {
    return 'Analysis complete';
  }
  if (lower.includes('skap') || lower.includes('skapat') || lower.includes('ny ')) {
    return 'Creation complete';
  }
  if (lower.includes('konfigur') || lower.includes('ställ')) {
    return 'Configuration complete';
  }
  if (lower.includes('diagnos') || lower.includes('felsök')) {
    return 'Diagnostics complete';
  }
  if (lower.includes('självuppdater')) {
    return 'Self-update patterns explored';
  }
  if (lower.includes('hook') || lower.includes('permission')) {
    return 'Hook configuration fixed';
  }
  if (lower.includes('förtydlig') || lower.includes('förklara') || lower.includes('klargjorde')) {
    return 'Clarification provided';
  }
  if (lower.includes('kartl') || lower.includes('dokumenter') || lower.includes('sammanst')) {
    return 'Documentation complete';
  }
  if (lower.includes('present') || lower.includes('visa') || lower.includes('förklarade')) {
    return 'Presentation complete';
  }
  if (lower.includes('identifi') || lower.includes('hitt') || lower.includes('upptäck')) {
    return 'Issue identified';
  }
  if (lower.includes('lös') || lower.includes('löste') || lower.includes('problem')) {
    return 'Problem solved';
  }
  if (lower.includes('design') || lower.includes('planera') || lower.includes('struktur')) {
    return 'Design complete';
  }
  if (lower.includes('test') || lower.includes('verifi') || lower.includes('kontroll')) {
    return 'Verification complete';
  }
  if (lower.includes('agent') || lower.includes('skill') || lower.includes('system')) {
    return 'System configured';
  }

  // Default fallback for any Swedish text
  return 'Task completed';
}

/**
 * Get the appropriate voice ID based on agent type and text language
 */
export function getVoiceId(agentType: string | null, text: string): string {
  // For Ogmios/Kai, ALWAYS use English voice (George)
  // Swedish voice ONLY when explicitly requested via skill activation
  if (!agentType || agentType === 'ogmios' || agentType === 'kai') {
    return AGENT_VOICE_IDS['ogmios']; // Always English (George)
  }

  // For other agents, use their specific voice or fallback to default
  return AGENT_VOICE_IDS[agentType.toLowerCase()] || AGENT_VOICE_IDS['default'];
}
