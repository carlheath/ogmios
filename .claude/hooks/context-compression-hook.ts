#!/usr/bin/env bun
/**
 * PreCompact Hook - Triggered before context compression
 *
 * Two functions:
 * 1. Sends voice/push notification about compression
 * 2. Injects preservation instructions via stdout so the model
 *    knows what to prioritize when summarizing context (Opus 4.6 upgrade)
 */

import { readFileSync, appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { getVoiceId } from './voice-mappings.ts';

interface NotificationPayload {
  title: string;
  message: string;
  voice_enabled: boolean;
  voice_id?: string;
  priority?: 'low' | 'normal' | 'high';
}

interface HookInput {
  session_id: string;
  transcript_path: string;
  hook_event_name: string;
  compact_type?: string;
}

interface TranscriptEntry {
  type: string;
  message?: {
    role?: string;
    content?: Array<{
      type: string;
      text: string;
    }>
  };
  timestamp?: string;
}

/**
 * Send notification to the Kai notification server
 */
async function sendNotification(payload: NotificationPayload): Promise<void> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

  try {
    await fetch(`${process.env.VOICE_SERVER_URL || 'http://localhost:8888'}/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    // Silently handle notification failures (timeout or network error)
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Count messages in transcript to provide context
 */
function getTranscriptStats(transcriptPath: string): { messageCount: number; isLarge: boolean } {
  try {
    const content = readFileSync(transcriptPath, 'utf-8');
    const lines = content.trim().split('\n');
    
    let userMessages = 0;
    let assistantMessages = 0;
    
    for (const line of lines) {
      if (line.trim()) {
        try {
          const entry = JSON.parse(line) as TranscriptEntry;
          if (entry.type === 'user') {
            userMessages++;
          } else if (entry.type === 'assistant') {
            assistantMessages++;
          }
        } catch {
          // Skip invalid JSON lines
        }
      }
    }
    
    const totalMessages = userMessages + assistantMessages;
    const isLarge = totalMessages > 50; // Consider large if more than 50 messages
    
    return { messageCount: totalMessages, isLarge };
  } catch (error) {
    return { messageCount: 0, isLarge: false };
  }
}

// Voice configuration is now centralized in voice-mappings.ts

async function main() {
  let hookInput: HookInput | null = null;
  
  try {
    // Read the JSON input from stdin
    const decoder = new TextDecoder();
    const reader = Bun.stdin.stream().getReader();
    let input = '';
    
    const timeoutPromise = new Promise<void>((resolve) => {
      setTimeout(() => resolve(), 500);
    });
    
    const readPromise = (async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        input += decoder.decode(value, { stream: true });
      }
    })();
    
    await Promise.race([readPromise, timeoutPromise]);
    
    if (input.trim()) {
      hookInput = JSON.parse(input) as HookInput;
    }
  } catch (error) {
    // Silently handle input errors
  }
  
  // Determine the type of compression
  const compactType = hookInput?.compact_type || 'auto';
  let message = 'Compressing context to continue';
  
  // Get transcript statistics if available
  if (hookInput && hookInput.transcript_path) {
    const stats = getTranscriptStats(hookInput.transcript_path);
    if (stats.messageCount > 0) {
      if (compactType === 'manual') {
        message = `Manually compressing ${stats.messageCount} messages`;
      } else {
        message = stats.isLarge 
          ? `Auto-compressing large context with ${stats.messageCount} messages`
          : `Compressing context with ${stats.messageCount} messages`;
      }
    }
  }
  
  // Send notification with voice (fire-and-forget, don't block compaction)
  const voiceId = getVoiceId(null, message); // null = ogmios/main assistant
  sendNotification({
    title: 'Ogmios Context',
    message: message,
    voice_enabled: true,
    voice_id: voiceId,
    priority: 'low',
  }).catch(() => {});

  // Log compaction event for tracking
  try {
    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const logPath = join(paiDir, 'memory', 'updates', 'compaction-log.md');
    const timestamp = new Date().toISOString();
    const logEntry = `\n## ${timestamp}\n- Type: ${compactType}\n- ${message}\n`;
    appendFileSync(logPath, logEntry);
  } catch {
    // Non-blocking — log failure is not critical
  }

  // Extract modified files from transcript for preservation
  let modifiedFiles: string[] = [];
  if (hookInput?.transcript_path) {
    try {
      const content = readFileSync(hookInput.transcript_path, 'utf-8');
      const fileMatches = content.match(/(?:Write|Edit|NotebookEdit).*?"file_path":\s*"([^"]+)"/g);
      if (fileMatches) {
        const paths = fileMatches.map(m => {
          const match = m.match(/"file_path":\s*"([^"]+)"/);
          return match ? match[1] : '';
        }).filter(Boolean);
        modifiedFiles = [...new Set(paths)];
      }
    } catch {
      // Non-blocking
    }
  }

  const filesSection = modifiedFiles.length > 0
    ? `\n8. **Files modified this session** (DO NOT lose this list):\n${modifiedFiles.map(f => `   - ${f}`).join('\n')}`
    : '';

  // Inject preservation instructions via stdout (captured by Claude Code)
  // These guide the model's native context compaction on what to prioritize
  const preservationHint = `<system-reminder>
CONTEXT COMPACTION ACTIVE — Preserve these elements with HIGH priority:

1. **Current task description and progress**: What the user asked for, completed steps, remaining steps
2. **Active skill/agent context**: Which skill is loaded, any agent results not yet synthesized
3. **Key entities**: Person names, project names, URLs, file paths mentioned
4. **Tool results not yet synthesized**: Raw data that hasn't been used in a response
5. **User preferences expressed this session**: Style choices, format requests, explicit instructions
6. **Progress markers**: Task list state, checkpoints, completed steps, todo items
7. **Decision points**: Choices made with rationale, alternatives rejected
${filesSection}

Discard with LOW priority:
- Verbose tool output already summarized in responses
- Intermediate search results already incorporated
- Duplicate information across messages
- System reminders that have been acknowledged
- Full file contents that were read but only partially relevant
</system-reminder>`;

  console.log(preservationHint);
  console.error('[context-compression] Preservation instructions injected');

  process.exit(0);
}

// Run the hook
main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('context-compression-hook', error);
  process.exit(0);
});