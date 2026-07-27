#!/usr/bin/env bun

/**
 * semantic-router.ts (v2.0)
 *
 * Semantic Skill Routing: Single source of truth from semantic-triggers.json
 *
 * Triggers: UserPromptSubmit
 *
 * Features:
 * - Phrase matching (multi-word patterns) → HIGH confidence
 * - Regex-based intent detection → MEDIUM confidence
 * - Keyword matching (consolidated) → LOW confidence
 * - Auto-activation support for high-confidence matches
 * - Agent delegation hints
 * - MCP focus recommendations
 *
 * v2.0 Changes:
 * - Removed dependency on skill-triggers.json
 * - Added support for keywords, delegates_to, mcp_focus, auto_activate
 * - Stronger output format for auto-activated skills
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface SemanticTrigger {
  intent?: string;
  taskType: string;
  phrases: string[];
  patterns: string[];
  keywords?: string[];
  delegates_to?: string | null;
  mcp_focus?: string[];
  auto_activate?: boolean;
}

interface AgentConfig {
  mcp_focus: string[];
  model_hint: string;
}

interface SemanticTriggerConfig {
  version: string;
  skills: Record<string, SemanticTrigger>;
  agents?: Record<string, AgentConfig>;
  // Optional: not present in current semantic-triggers.json. Code skips passes
  // that require them when missing instead of crashing.
  taskTypeMapping?: Record<string, string[]>;
  fallbackRules?: Array<{
    condition: string;
    action: string;
    default: string;
  }>;
}

interface RoutingResult {
  skill: string | null;
  confidence: 'high' | 'medium' | 'low';
  intent: string;
  taskType: string;
  matchedBy: 'phrase' | 'pattern' | 'keyword' | 'fallback';
  skillConfig?: SemanticTrigger;
}

function loadSemanticTriggers(paiDir: string): SemanticTriggerConfig | null {
  const triggersPath = join(paiDir, 'semantic-triggers.json');
  try {
    if (existsSync(triggersPath)) {
      return JSON.parse(readFileSync(triggersPath, 'utf-8'));
    }
  } catch (e) {
    console.error('[semantic-router] Could not load semantic triggers:', e);
  }
  return null;
}

function matchPhrases(text: string, phrases: string[]): boolean {
  const lower = text.toLowerCase();
  return phrases.some(phrase => lower.includes(phrase.toLowerCase()));
}

function matchPatterns(text: string, patterns: string[]): boolean {
  return patterns.some(pattern => {
    try {
      const regex = new RegExp(pattern, 'i');
      return regex.test(text);
    } catch (e) {
      return false;
    }
  });
}

function matchKeywords(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  return keywords.some(keyword => {
    const kwLower = keyword.toLowerCase();
    // Match whole words or as part of compound words
    return words.some(word => word === kwLower || word.includes(kwLower));
  });
}

function routeWithSemantics(
  text: string,
  semanticConfig: SemanticTriggerConfig
): RoutingResult | null {
  const lower = text.toLowerCase();

  // Iterate in declaration order (semantic-triggers.json controls ordering).
  // Priority field was decoration — Tier system retired 2026-04-29. See SKILLS-INDEX.md "Activation model".
  const skillEntries = Object.entries(semanticConfig.skills);

  // Pass 1: Check phrases (highest confidence)
  for (const [skillName, trigger] of skillEntries) {
    if (trigger.phrases && matchPhrases(text, trigger.phrases)) {
      return {
        skill: skillName,
        confidence: 'high',
        intent: trigger.intent ?? trigger.taskType,
        taskType: trigger.taskType,
        matchedBy: 'phrase',
        skillConfig: trigger,
      };
    }
  }

  // Pass 2: Check regex patterns (medium confidence)
  for (const [skillName, trigger] of skillEntries) {
    if (trigger.patterns && trigger.patterns.length > 0 && matchPatterns(text, trigger.patterns)) {
      return {
        skill: skillName,
        confidence: 'medium',
        intent: trigger.intent ?? trigger.taskType,
        taskType: trigger.taskType,
        matchedBy: 'pattern',
        skillConfig: trigger,
      };
    }
  }

  // Pass 3: Check keywords (low confidence) - consolidated from skill-triggers.json
  for (const [skillName, trigger] of skillEntries) {
    if (trigger.keywords && matchKeywords(text, trigger.keywords)) {
      return {
        skill: skillName,
        confidence: 'low',
        intent: trigger.intent ?? trigger.taskType,
        taskType: trigger.taskType,
        matchedBy: 'keyword',
        skillConfig: trigger,
      };
    }
  }

  // Pass 4: Check fallback rules (skip if config has none — current default)
  for (const rule of semanticConfig.fallbackRules ?? []) {
    if (rule.condition.includes("'skriv'") && lower.includes('skriv')) {
      const defaultSkill = semanticConfig.skills[rule.default];
      return {
        skill: rule.default,
        confidence: 'low',
        intent: 'writing',
        taskType: 'writing',
        matchedBy: 'fallback',
        skillConfig: defaultSkill,
      };
    }
    if (rule.condition.includes("'write'") && lower.includes('write')) {
      const defaultSkill = semanticConfig.skills[rule.default];
      return {
        skill: rule.default,
        confidence: 'low',
        intent: 'writing',
        taskType: 'writing',
        matchedBy: 'fallback',
        skillConfig: defaultSkill,
      };
    }
    if (rule.condition.includes("'research'") && lower.includes('research')) {
      const defaultSkill = semanticConfig.skills[rule.default];
      return {
        skill: rule.default,
        confidence: 'low',
        intent: 'research',
        taskType: 'research',
        matchedBy: 'fallback',
        skillConfig: defaultSkill,
      };
    }
  }

  return null;
}

function formatAutoActivation(result: RoutingResult): string {
  if (!result.skill || !result.skillConfig) return '';

  const config = result.skillConfig;
  // A high-confidence (phrase) match is the strongest signal we have, so it must
  // trigger mandatory activation on its own. The explicit auto_activate flag is an
  // optional override for skills that opt in even at lower confidence. Gating solely
  // on auto_activate meant the strongest matches produced the weakest nudge whenever
  // the flag was absent from the triggers config.
  const shouldAutoActivate =
    result.confidence === 'high' || config.auto_activate === true;

  if (shouldAutoActivate) {
    // Strong auto-activation format
    return `
=== 🎯 SKILL AUTO-ACTIVATED ===

**SKILL:** ${result.skill}
**CONFIDENCE:** HIGH (auto-activated)
**INTENT:** ${result.intent}
**TASK TYPE:** ${result.taskType}

⚠️ **MANDATORY ACTION:**
You MUST now use the Skill tool with skill: "${result.skill}" BEFORE producing your main output.
This is non-negotiable for high-confidence matches.

${config.delegates_to ? `**DELEGATE TO:** ${config.delegates_to} agent for research/gathering` : ''}
${config.mcp_focus && config.mcp_focus.length > 0 ? `
**MCP TOOLS AVAILABLE:** ${config.mcp_focus.join(', ')}
Use via ToolSearch: \`+<server> <keyword>\`
` : ''}
=== END AUTO-ACTIVATION ===
`;
  }

  // Standard routing advice for medium/low confidence
  const confidenceEmoji = result.confidence === 'medium' ? '🔍' : '💡';

  return `
=== SEMANTIC SKILL ROUTING ===

${confidenceEmoji} **Detected Intent:** ${result.intent}
**Recommended Skill:** ${result.skill}
**Task Type:** ${result.taskType}
**Confidence:** ${result.confidence} (matched by ${result.matchedBy})

**Action:**
${result.confidence === 'medium'
  ? `Consider using Skill tool with skill: "${result.skill}"`
  : `Low confidence - verify intent or use /skill/${result.skill}`}

${config.delegates_to ? `**Agent hint:** ${config.delegates_to}` : ''}
${config.mcp_focus && config.mcp_focus.length > 0 ? `
**MCP tools:** ${config.mcp_focus.join(', ')}
Use via ToolSearch: \`+<server> <keyword>\`
` : ''}
=== END ROUTING ===
`;
}

async function main() {
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');

    // Skip for subagents
    const claudeProjectDir = process.env.CLAUDE_PROJECT_DIR || '';
    const isSubagent = claudeProjectDir.includes('/.claude/agents/') ||
                      process.env.CLAUDE_AGENT_TYPE !== undefined;

    if (isSubagent) {
      process.exit(0);
    }

    // Read user prompt from stdin
    let input = '';
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        input += decoder.decode(value, { stream: true });
      }
    } catch (e) {
      // Silent fail
    }

    if (!input) {
      process.exit(0);
    }

    // Parse the hook input
    let userPrompt = '';
    try {
      const parsed = JSON.parse(input);
      if (parsed.prompt) {
        userPrompt = parsed.prompt;
      } else if (parsed.message?.content) {
        userPrompt = typeof parsed.message.content === 'string'
          ? parsed.message.content
          : JSON.stringify(parsed.message.content);
      } else if (parsed.messages && Array.isArray(parsed.messages)) {
        const lastUserMsg = parsed.messages.filter((m: any) => m.role === 'user').pop();
        if (lastUserMsg) {
          userPrompt = typeof lastUserMsg.content === 'string'
            ? lastUserMsg.content
            : JSON.stringify(lastUserMsg.content);
        }
      }
    } catch (e) {
      userPrompt = input;
    }

    if (!userPrompt || userPrompt.length < 3) {
      process.exit(0);
    }

    // Load triggers (single source of truth)
    const semanticConfig = loadSemanticTriggers(paiDir);

    if (!semanticConfig) {
      console.error('[semantic-router] No semantic-triggers.json found');
      process.exit(0);
    }

    // Route the request
    const result = routeWithSemantics(userPrompt, semanticConfig);

    if (result && result.skill) {
      const isAutoActivate = result.confidence === 'high' || result.skillConfig?.auto_activate === true;
      console.error(`[semantic-router] Routed to: ${result.skill} (${result.confidence}${isAutoActivate ? ', auto-activate' : ''})`);

      // Output routing advice for high/medium confidence only
      if (result.confidence === 'high' || result.confidence === 'medium') {
        const advice = formatAutoActivation(result);
        console.log(`<system-reminder>
${advice}
</system-reminder>`);
      }
    } else if (result && result.confidence === 'low') {
      console.error(`[semantic-router] Low-confidence match: ${result.skill} (skipped output)`);
    } else {
      console.error('[semantic-router] No skill match found');
    }

    process.exit(0);

  } catch (error) {
    console.error('[semantic-router] Error:', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('semantic-router', error);
    process.exit(0);
  }
}

// E3 (Sprint 5) — top-level safety net
process.on('uncaughtException', async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('semantic-router', error);
  process.exit(0);
});
process.on('unhandledRejection', async (reason) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('semantic-router', reason);
  process.exit(0);
});

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('semantic-router', error);
  process.exit(0);
});
