#!/usr/bin/env bun

/**
 * Subagent stop hook — Voice notification when an agent task completes
 *
 * Uses shared utils/ for transcript parsing, completion extraction, and voice.
 */

import { readStdinJson } from './utils/stdin-reader.ts';
import { findTaskResultWithRetry } from './utils/transcript-parser.ts';
import { extractFromAgentOutput } from './utils/completion-extractor.ts';
import { AGENT_VOICE_IDS } from './voice-mappings.ts';
import { sendAgentVoiceNotification } from './utils/voice-notify.ts';

async function main() {
  console.error('🔍 SubagentStop hook started');

  // 1. Read input
  const input = await readStdinJson();
  if (!input?.transcript_path) {
    console.error('❌ No transcript path provided');
    process.exit(0);
  }

  // 2. Find task result with retry
  const { result: taskOutput, agentType } = await findTaskResultWithRetry(input.transcript_path);
  if (!taskOutput) {
    console.error('No Task result found in transcript after waiting');
    process.exit(0);
  }

  // 3. Extract completion message
  const { message: completionMessage, agentType: extractedAgentType } = extractFromAgentOutput(taskOutput);
  if (!completionMessage) {
    console.error('No specific completion message found in Task output');
    process.exit(0);
  }

  // 4. Send voice notification
  const finalAgentType = extractedAgentType || agentType || 'default';
  const voiceId = AGENT_VOICE_IDS[finalAgentType] || AGENT_VOICE_IDS.default;
  await sendAgentVoiceNotification(completionMessage, finalAgentType, voiceId);
}

main().catch(async (error) => {
  console.error(error);
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('subagent-stop-hook', error);
});
