/**
 * Extract COMPLETED and CUSTOM COMPLETED markers from text
 */

export interface CompletionResult {
  message: string | null;
  isCustom: boolean;
  agentType: string | null;
}

/**
 * Try to extract a CUSTOM COMPLETED line from text
 */
function extractCustomCompleted(text: string): string | null {
  let match = text.match(/(?:^|\n)🗣️\s*\*{0,2}CUSTOM\s+COMPLETED:?\*{0,2}\s*(.+?)(?:\n|$)/im);
  if (!match) {
    match = text.match(/(?:^|\n)CUSTOM\s+COMPLETED:\s*(.+?)(?:\n|$)/im);
    if (match) console.error('⚠️ Found CUSTOM COMPLETED without emoji');
  }
  if (!match) return null;

  const cleaned = match[1].trim()
    .replace(/\[.*?\]/g, '')
    .replace(/\*+/g, '')
    .trim();

  // Only valid if under 8 words
  if (cleaned && cleaned.split(/\s+/).length <= 8) return cleaned;
  return null;
}

/**
 * Try to extract a regular COMPLETED line from text.
 * Recognises both the new convention (`COMPLETED [SKILL: x] summary`) and
 * the legacy convention (`🎯 COMPLETED: summary`). Strips `[SKILL: ...]`
 * marker from the voiced output.
 */
function extractCompleted(text: string): string | null {
  // Primary: new convention — `COMPLETED [SKILL: x] summary` (no emoji, no colon)
  let match = text.match(/(?:^|\n)\*{0,2}COMPLETED\s*\[SKILL:\s*[^\]]*\]\s*(.+?)(?:\n|$)/im);
  if (!match) {
    // Legacy: `🎯 COMPLETED: summary`
    match = text.match(/🎯\s*\*{0,2}COMPLETED:?\*{0,2}\s*(.+?)(?:\n|$)/im);
  }
  if (!match) {
    // Fallback: bare `COMPLETED: summary` or `COMPLETED summary`
    match = text.match(/(?:^|\n)\*{0,2}COMPLETED:?\*{0,2}\s*(.+?)(?:\n|$)/im);
    if (match) console.error('⚠️ Found COMPLETED without emoji or SKILL marker');
  }
  if (!match) return null;
  // Strip any leftover [SKILL: ...] / [AGENT: ...] / [TAG: ...] brackets
  return match[1].trim().replace(/\[[A-Z]+:[^\]]*\]\s*/g, '').trim() || null;
}

/**
 * Extract completion message from assistant response text
 */
export function extractFromAssistantText(text: string): CompletionResult {
  // Priority 1: CUSTOM COMPLETED
  const custom = extractCustomCompleted(text);
  if (custom) {
    return { message: custom, isCustom: true, agentType: null };
  }

  // Priority 2: Regular COMPLETED
  const completed = extractCompleted(text);
  if (completed) {
    return { message: completed, isCustom: false, agentType: null };
  }

  return { message: null, isCustom: false, agentType: null };
}

/**
 * Extract completion message from agent/Task output text
 */
export function extractFromAgentOutput(taskOutput: string): CompletionResult {
  // Priority 1: CUSTOM COMPLETED in agent output
  const customMatch = taskOutput.match(/(?:🗣️\s*)?(?:\*+)?CUSTOM\s+COMPLETED:\s*(?:\*+)?\s*(.+?)(?:\n|$)/im);
  if (customMatch) {
    let customText = customMatch[1].trim()
      .replace(/\[.*?\]/g, '')
      .replace(/\*+/g, '')
      .trim();

    if (customText && customText.split(/\s+/).length <= 8) {
      const agentType = detectAgentType(taskOutput);
      return { message: customText, isCustom: true, agentType };
    }
  }

  // Priority 2: [AGENT:type] I completed ... pattern
  const agentPatterns = [
    /\*{0,2}(?:🎯\s*)?COMPLETED:?\*{0,2}\s*\[AGENT:(\w+)\]\s*I\s+completed\s+(.+?)(?:\n|$)/is,
    /\[AGENT:(\w+)\]\s*I\s+completed\s+(.+?)(?:\.|!|\n|$)/is,
  ];
  for (const pattern of agentPatterns) {
    const match = taskOutput.match(pattern);
    if (match?.[1] && match?.[2]) {
      const agentType = match[1].toLowerCase();
      const message = match[2].trim().replace(/\*+/g, '').replace(/\s+/g, ' ');
      const agentName = agentType.charAt(0).toUpperCase() + agentType.slice(1);
      return { message: `${agentName} completed ${message}`, isCustom: false, agentType };
    }
  }

  // Priority 3: Generic COMPLETED patterns
  const genericPatterns = [
    /\*+🎯\s*COMPLETED:\*+\s*(.+?)(?:\n|$)/i,
    /\*+COMPLETED:\*+\s*(.+?)(?:\n|$)/i,
    /🎯\s*COMPLETED:\s*(.+?)(?:\n|$)/i,
    /COMPLETED:\s*(.+?)(?:\n|$)/i,
    /Sub-agent\s+\w+\s+completed\s+(.+?)(?:\.|!|\n|$)/i,
    /Agent\s+completed\s+(.+?)(?:\.|!|\n|$)/i,
  ];

  for (const pattern of genericPatterns) {
    const match = taskOutput.match(pattern);
    if (match?.[1]) {
      let message = match[1].trim()
        .replace(/^(the\s+)?requested\s+task$/i, '')
        .replace(/\*+/g, '')
        .replace(/\s+/g, ' ');

      if (message && !message.match(/^(the\s+)?requested\s+task$/i) && !message.match(/^task$/i) && message.length > 5) {
        const agentType = detectAgentType(taskOutput);
        return { message, isCustom: false, agentType };
      }
    }
  }

  return { message: null, isCustom: false, agentType: null };
}

/**
 * Detect agent type from output text
 */
function detectAgentType(text: string): string | null {
  const patterns = [
    /\[AGENT:(\w+)\]/i,
    /Sub-agent\s+(\w+)\s+completed/i,
    /(\w+)\s+Agent\s+completed/i,
    /🎯\s*COMPLETED:\s*\[AGENT:(\w+)\]/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1].toLowerCase();
  }
  return null;
}
