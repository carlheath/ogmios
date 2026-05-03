/**
 * Parse JSONL transcripts to extract user queries, assistant responses, and agent tasks
 */

import { readFileSync, existsSync } from 'fs';

export interface TranscriptEntry {
  type: string;
  message?: {
    content: Array<{ type: string; text?: string; name?: string; id?: string; input?: any; tool_use_id?: string; content?: string }>;
  };
}

export interface AgentTaskInfo {
  isAgentTask: boolean;
  taskResult: string;
  agentType: string;
}

export interface ParsedTranscript {
  lines: string[];
  lastUserQuery: string;
  agentTask: AgentTaskInfo;
  lastAssistantContent: string;
  lastCompletedEntry: TranscriptEntry | null;
  lastTextEntry: TranscriptEntry | null;
}

/**
 * Extract the last user query from transcript lines
 */
export function findLastUserQuery(lines: string[]): string {
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const entry: TranscriptEntry = JSON.parse(lines[i]);
      if (entry.type === 'user' && entry.message?.content) {
        const content = entry.message.content;
        for (const item of content) {
          if (item.type === 'text' && item.text) {
            return item.text;
          }
        }
      }
    } catch {
      // Skip invalid JSON
    }
  }
  return '';
}

/**
 * Detect if the last assistant message used a Task tool (agent delegation)
 */
export function findAgentTask(lines: string[]): AgentTaskInfo {
  const result: AgentTaskInfo = { isAgentTask: false, taskResult: '', agentType: '' };

  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const entry: TranscriptEntry = JSON.parse(lines[i]);
      if (entry.type === 'assistant' && entry.message?.content) {
        for (const content of entry.message.content) {
          if (content.type === 'tool_use' && content.name === 'Task') {
            result.agentType = content.input?.subagent_type || '';

            // Find matching tool_result
            for (let j = i + 1; j < lines.length; j++) {
              try {
                const resultEntry: TranscriptEntry = JSON.parse(lines[j]);
                if (resultEntry.type === 'user' && resultEntry.message?.content) {
                  for (const rc of resultEntry.message.content) {
                    if (rc.type === 'tool_result' && rc.tool_use_id === content.id) {
                      result.taskResult = rc.content || '';
                      result.isAgentTask = true;
                      return result;
                    }
                  }
                }
              } catch { /* skip */ }
            }
            return result;
          }
        }
        break; // Only check last assistant message
      }
    } catch {
      // Skip invalid JSON
    }
  }
  return result;
}

/**
 * Find the last assistant entry with COMPLETED markers, or fall back to last text entry
 */
export function findLastAssistantEntry(lines: string[]): { completedEntry: TranscriptEntry | null; textEntry: TranscriptEntry | null } {
  let completedEntry: TranscriptEntry | null = null;
  let textEntry: TranscriptEntry | null = null;

  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const entry: TranscriptEntry = JSON.parse(lines[i]);
      if (entry.type === 'assistant' && entry.message?.content) {
        const textContent = entry.message.content
          .filter((c) => c.type === 'text' && c.text)
          .map((c) => c.text)
          .join(' ');

        if (textContent) {
          if (!textEntry) textEntry = entry;

          const hasValidMarker =
            /(?:^|\n)🗣️\s*\*{0,2}CUSTOM\s+COMPLETED:?\*{0,2}\s*\[SKILL:\w+\]\s*[^\[\n]+/m.test(textContent) ||
            /(?:^|\n)🎯\s*\*{0,2}COMPLETED:?\*{0,2}\s*\[SKILL:\w+\]\s*[^\[\n]+/m.test(textContent);

          if (hasValidMarker) {
            completedEntry = entry;
            break;
          }
        }
      }
    } catch {
      // Skip invalid JSON
    }
  }

  return { completedEntry, textEntry };
}

/**
 * Parse a full transcript file
 */
export function parseTranscript(transcriptPath: string): ParsedTranscript | null {
  let transcript: string;
  try {
    transcript = readFileSync(transcriptPath, 'utf-8');
  } catch (e) {
    console.error(`❌ Error reading transcript: ${e}`);
    return null;
  }

  const lines = transcript.trim().split('\n');
  const lastUserQuery = findLastUserQuery(lines);
  const agentTask = findAgentTask(lines);
  const { completedEntry, textEntry } = findLastAssistantEntry(lines);

  // Build last assistant content
  let lastAssistantContent = '';
  const entry = completedEntry || textEntry;
  if (entry?.message?.content) {
    lastAssistantContent = entry.message.content.map((c) => c.text || '').join(' ');
  }

  return {
    lines,
    lastUserQuery,
    agentTask,
    lastAssistantContent,
    lastCompletedEntry: completedEntry,
    lastTextEntry: textEntry,
  };
}

/**
 * Find Task result in transcript with retry (for subagent-stop-hook)
 */
export async function findTaskResultWithRetry(
  transcriptPath: string,
  maxAttempts = 10
): Promise<{ result: string | null; agentType: string | null }> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, Math.min(100 * attempt, 500)));
    }

    if (!existsSync(transcriptPath)) continue;

    try {
      const transcript = readFileSync(transcriptPath, 'utf-8');
      const lines = transcript.trim().split('\n');

      for (let i = lines.length - 1; i >= 0; i--) {
        try {
          const entry: TranscriptEntry = JSON.parse(lines[i]);
          if (entry.type === 'assistant' && entry.message?.content) {
            for (const content of entry.message.content) {
              if (content.type === 'tool_use' && content.name === 'Task') {
                for (let j = i + 1; j < lines.length; j++) {
                  const resultEntry: TranscriptEntry = JSON.parse(lines[j]);
                  if (resultEntry.type === 'user' && resultEntry.message?.content) {
                    for (const rc of resultEntry.message.content) {
                      if (rc.type === 'tool_result' && rc.tool_use_id === content.id) {
                        const taskOutput = rc.content || '';
                        let agentType = 'default';
                        const agentMatch = taskOutput.match(/Sub-agent\s+(\w+)\s+completed/i);
                        if (agentMatch) agentType = agentMatch[1].toLowerCase();
                        return { result: taskOutput, agentType };
                      }
                    }
                  }
                }
              }
            }
          }
        } catch { /* skip */ }
      }
    } catch { /* retry */ }
  }

  return { result: null, agentType: null };
}
