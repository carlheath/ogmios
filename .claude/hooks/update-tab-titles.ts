#!/usr/bin/env bun
/**
 * Update Tab Titles Hook - Ogmios
 *
 * Triggers: UserPromptSubmit
 * Purpose: Update tab titles with task context
 *
 * Simple implementation - extracts key info from prompt
 */

interface HookParams {
  event: string;
  data: {
    userMessage?: string;
  };
}

function generateTabTitle(userMessage: string): string {
  // Extract first meaningful phrase (up to 50 chars)
  const cleaned = userMessage
    .replace(/^(please|can you|could you|would you|help me|i need|i want)/i, '')
    .trim();

  const title = cleaned.substring(0, 50);
  return title + (cleaned.length > 50 ? '...' : '');
}

async function main(params: HookParams) {
  const { userMessage = '' } = params.data;

  if (!userMessage) {
    console.error('[Tab Title] No user message, skipping');
    return "";
  }

  const title = generateTabTitle(userMessage);
  console.error(`[Tab Title] Set to: "${title}"`);

  // Tab title update happens via Claude Code internal mechanism
  // This hook just logs for now - actual implementation would use
  // Claude Code API when available

  return "";
}

// Execute hook
const params: HookParams = {
  event: process.env.HOOK_EVENT || "UserPromptSubmit",
  data: process.env.HOOK_DATA ? JSON.parse(process.env.HOOK_DATA) : {}
};

main(params).then(result => {
  if (result) {
    console.log(result);
  }
  process.exit(0);
}).catch(async error => {
  console.error("Tab title hook error:", error);
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('update-tab-titles', error);
  process.exit(0);
});
