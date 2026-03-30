/**
 * Generate intelligent spoken responses from completion markers
 */

const GENERIC_PHRASES = [
  'completed successfully',
  'task completed',
  'done successfully',
  'finished successfully',
  'completed the task',
  'completed your request',
];

/**
 * Generate an intelligent spoken response from a completion line, considering context
 */
export function generateIntelligentResponse(
  userQuery: string,
  assistantResponse: string,
  completedLine: string
): string {
  const cleanCompleted = completedLine
    .replace(/\*+/g, '')
    .replace(/\[AGENT:\w+\]\s*/i, '')
    .trim();

  const isGenericCompleted = GENERIC_PHRASES.some(
    (phrase) =>
      cleanCompleted.toLowerCase() === phrase ||
      cleanCompleted.toLowerCase() === `${phrase}.`
  );

  // Prefer custom, non-generic completed messages
  if (!isGenericCompleted && cleanCompleted.length > 10) {
    return cleanCompleted;
  }

  const queryLC = userQuery.toLowerCase();

  // Simple thanks
  if (queryLC.match(/^(thank|thanks|awesome|great|good job|well done)[\s!?.]*$/i)) {
    return "You're welcome!";
  }

  // Simple math
  if (queryLC.match(/^\s*\d+\s*[\+\-\*\/]\s*\d+\s*\??$/)) {
    const resultMatch = assistantResponse.match(
      /=\s*(-?\d+(?:\.\d+)?)|(?:equals?|is)\s+(-?\d+(?:\.\d+)?)/i
    );
    if (resultMatch) return resultMatch[1] || resultMatch[2];
  }

  // Simple yes/no
  if (queryLC.match(/^(is|are|was|were)\s+\w+\s+\w+\??$/i)) {
    if (cleanCompleted.toLowerCase() === 'yes' || cleanCompleted.toLowerCase() === 'no') {
      return cleanCompleted;
    }
  }

  // Simple time query
  if (queryLC.match(/^what\s+time\s+is\s+it\??$/i)) {
    const timeMatch = assistantResponse.match(/\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?/i);
    if (timeMatch) return timeMatch[0];
  }

  // Default: use the actual completed message
  return cleanCompleted;
}
