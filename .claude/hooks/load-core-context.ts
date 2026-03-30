#!/usr/bin/env bun

/**
 * load-core-context.ts
 *
 * Loads full SKILL.md at session start (Opus 4.6 upgrade: 1M context).
 * Previously loaded only frontmatter for progressive disclosure.
 * With 1M tokens, full SKILL.md (~6KB = 1.5k tokens) is negligible.
 *
 * Purpose:
 * - Inject complete identity, rules, contacts, and skills list
 * - Eliminate extra loading step on first prompt
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

async function main() {
  try {
    const claudeProjectDir = process.env.CLAUDE_PROJECT_DIR || '';
    const isSubagent = claudeProjectDir.includes('/.claude/agents/') ||
                      process.env.CLAUDE_AGENT_TYPE !== undefined;

    if (isSubagent) {
      console.error('Subagent session - skipping PAI context loading');
      process.exit(0);
    }

    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const paiSkillPath = join(paiDir, 'skills/CORE/SKILL.md');

    if (!existsSync(paiSkillPath)) {
      console.error(`PAI skill not found at: ${paiSkillPath}`);
      process.exit(1);
    }

    const fullContent = readFileSync(paiSkillPath, 'utf-8');

    console.error(`Loaded full SKILL.md: ${fullContent.length} chars (~${Math.round(fullContent.length / 4)} tokens)`);

    const message = `<system-reminder>
PAI CORE CONTEXT (Auto-loaded at Session Start)

The following context has been loaded from ${paiSkillPath}:

${fullContent}
</system-reminder>`;

    console.log(message);

    console.error('Full SKILL.md injected (Opus 4.6 -- progressive disclosure no longer needed)');
    process.exit(0);
  } catch (error) {
    console.error('Error in load-core-context hook:', error);
    process.exit(1);
  }
}

main();
