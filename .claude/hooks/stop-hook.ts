#!/usr/bin/env bun

/**
 * Stop hook — Voice notification + tab title on session end
 *
 * Orchestrator that uses utils/ for all heavy lifting:
 * - Reads stdin for transcript path
 * - Parses transcript for completion markers
 * - Sends voice notification
 * - Sets terminal tab title
 */

import { readStdinJson } from './utils/stdin-reader.ts';
import { parseTranscript } from './utils/transcript-parser.ts';
import { extractFromAssistantText, extractFromAgentOutput } from './utils/completion-extractor.ts';
import { generateIntelligentResponse } from './utils/intelligent-response.ts';
import { generateTabTitle, setTabTitle } from './utils/tab-title.ts';
import { sendVoiceNotification } from './utils/voice-notify.ts';
import { validateSkillMarker, logMarkerValidation } from './utils/skill-marker-validator.ts';

async function main() {
  const timestamp = new Date().toISOString();
  console.error(`\n🎬 STOP-HOOK TRIGGERED AT ${timestamp}`);

  // 1. Read input
  const input = await readStdinJson();
  if (!input?.transcript_path) {
    console.error('❌ No transcript_path in input');
    process.exit(0);
  }
  console.error(`📁 Transcript path: ${input.transcript_path}`);

  // 2. Parse transcript
  const parsed = parseTranscript(input.transcript_path);
  if (!parsed) process.exit(0);
  console.error(`📜 Transcript loaded: ${parsed.lines.length} lines`);

  // 3. Extract completion message
  let message = '';
  let agentType = parsed.agentTask.agentType;

  // Check assistant response for completion markers
  const entry = parsed.lastCompletedEntry || parsed.lastTextEntry;
  if (entry?.message?.content) {
    const content = entry.message.content.map((c) => c.text || '').join(' ');

    // A2: post-validate the [SKILL:xxx] marker, log F1.1 leakage
    const markerCheck = validateSkillMarker(content);
    logMarkerValidation(markerCheck, input.transcript_path);
    if (markerCheck.status === 'placeholder') {
      console.error(`⚠️ Skill marker placeholder leak: "${markerCheck.raw}" (F1.1, logged)`);
    } else if (markerCheck.status === 'unknown') {
      console.error(`⚠️ Skill marker unknown: "${markerCheck.skill}" not in registry (logged)`);
    }

    const result = extractFromAssistantText(content);

    if (result.message && result.isCustom) {
      message = result.message;
      console.error(`🗣️ OGMIOS CUSTOM VOICE: ${message}`);
    } else if (result.message && !parsed.agentTask.isAgentTask) {
      message = generateIntelligentResponse(parsed.lastUserQuery, content, result.message);
      console.error(`🎯 OGMIOS INTELLIGENT: ${message}`);
    } else if (!result.message && !parsed.agentTask.isAgentTask) {
      // No COMPLETED line found — warn
      console.error('');
      console.error('⚠️ ========================================');
      console.error('⚠️ NO COMPLETION MARKER FOUND');
      console.error('⚠️ ========================================');
      console.error('⚠️ Voice system cannot function without completion markers!');
      console.error('💡 Ogmios should include:');
      console.error('   🎯 COMPLETED: [SKILL:name] [Task description]');
      console.error('   🗣️ CUSTOM COMPLETED: [SKILL:name] [Voice response]');
      console.error('⚠️ ========================================');
      console.error('');
    }
  }

  // If no message yet and an agent was used, check agent output
  if (!message && parsed.agentTask.isAgentTask && parsed.agentTask.taskResult) {
    const agentResult = extractFromAgentOutput(parsed.agentTask.taskResult);
    if (agentResult.message) {
      if (agentResult.isCustom) {
        message = agentResult.message;
        console.error(`🗣️ AGENT CUSTOM VOICE (fallback): ${message}`);
      } else {
        message = generateIntelligentResponse(
          parsed.lastUserQuery,
          parsed.agentTask.taskResult,
          agentResult.message
        );
        console.error(`🎯 AGENT INTELLIGENT (fallback): ${message}`);
      }
      if (agentResult.agentType) agentType = agentResult.agentType;
    }
  }

  // 4. Send voice notification
  if (message) {
    await sendVoiceNotification(message, agentType);
  }

  // 5. Set tab title
  let tabTitle = message || '';

  if (!tabTitle && parsed.lastUserQuery) {
    // Try extracting from last assistant response
    if (parsed.lastAssistantContent) {
      // Match new convention (COMPLETED [SKILL: x] summary) or legacy (🎯 COMPLETED: summary)
      const match =
        parsed.lastAssistantContent.match(/(?:^|\n)\*{0,2}COMPLETED\s*\[SKILL:\s*[^\]]*\]\s*(.+?)(?:\n|$)/im) ||
        parsed.lastAssistantContent.match(/🎯\s*\*{0,2}COMPLETED:?\*{0,2}\s*(.+?)(?:\n|$)/im);
      if (match) {
        tabTitle = match[1].trim().replace(/\*+/g, '').replace(/\[.*?\]/g, '').trim();
      }
    }

    if (!tabTitle) {
      tabTitle = generateTabTitle(parsed.lastUserQuery, '');
    }
  }

  setTabTitle(tabTitle);

  // 6. Done
  console.error(`📝 User query: ${parsed.lastUserQuery || 'No query found'}`);
  console.error(`✅ Message: ${message || 'No completion message'}`);
  console.error(`🎬 STOP-HOOK COMPLETED SUCCESSFULLY at ${new Date().toISOString()}\n`);
}

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('stop-hook', error);
});
