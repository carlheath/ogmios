/**
 * Generate and set terminal tab titles
 */

const STOP_WORDS = new Set([
  'the', 'and', 'but', 'for', 'are', 'with', 'his', 'her', 'this', 'that',
  'you', 'can', 'will', 'have', 'been', 'your', 'from', 'they', 'were',
  'said', 'what', 'them', 'just', 'told', 'how', 'does', 'into', 'about',
]);

const ACTION_VERBS: Record<string, string> = {
  write: 'Wrote', make: 'Made', send: 'Sent',
};

const VERB_LIST = [
  'test', 'rename', 'fix', 'debug', 'research', 'write', 'create', 'make',
  'build', 'implement', 'analyze', 'review', 'update', 'modify', 'generate',
  'develop', 'design', 'deploy', 'configure', 'setup', 'install', 'remove',
  'delete', 'add', 'check', 'verify', 'validate', 'optimize', 'refactor',
  'enhance', 'improve', 'send', 'email', 'help', 'updated', 'fixed',
  'created', 'built', 'added',
];

/**
 * Generate a 4-word tab title from a completed line or user prompt
 */
export function generateTabTitle(prompt: string, completedLine?: string): string {
  if (completedLine) {
    const cleanCompleted = completedLine
      .replace(/\*+/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/🎯\s*\*{0,2}COMPLETED:?\*{0,2}\s*/gi, '')
      .trim();

    const completedWords = cleanCompleted.split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()) && w.toLowerCase() !== 'completed')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

    if (completedWords.length >= 2) {
      const summary = completedWords.slice(0, 4);
      while (summary.length < 4) summary.push('Done');
      return summary.slice(0, 4).join(' ');
    }
  }

  // Fall back to prompt parsing
  const cleanPrompt = prompt.replace(/[^\w\s]/g, ' ').trim();
  const words = cleanPrompt.split(/\s+/).filter((w) =>
    w.length > 2 && !STOP_WORDS.has(w.toLowerCase())
  );

  const lowerPrompt = prompt.toLowerCase();
  const titleWords: string[] = [];

  // Find action verb
  for (const verb of VERB_LIST) {
    if (lowerPrompt.includes(verb)) {
      let pastTense = ACTION_VERBS[verb];
      if (!pastTense) {
        pastTense = verb.endsWith('e')
          ? verb.charAt(0).toUpperCase() + verb.slice(1, -1) + 'ed'
          : verb.charAt(0).toUpperCase() + verb.slice(1) + 'ed';
      }
      titleWords.push(pastTense);
      break;
    }
  }

  // Add remaining words
  const remaining = words
    .filter((w) => !VERB_LIST.includes(w.toLowerCase()))
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

  for (const word of remaining) {
    if (titleWords.length < 4) titleWords.push(word);
    else break;
  }

  // Pad to reasonable length
  if (titleWords.length === 0) titleWords.push('Completed');
  if (titleWords.length === 1) titleWords.push('Task');
  if (titleWords.length === 2) titleWords.push('Successfully');
  if (titleWords.length === 3) titleWords.push('Done');

  return titleWords.slice(0, 4).join(' ');
}

/**
 * Set the terminal tab title via ANSI escape sequences
 */
export function setTabTitle(title: string): void {
  if (!title) return;

  try {
    const escapedTitle = title.replace(/'/g, "'\\''");
    const { execSync } = require('child_process');
    execSync(`printf '\\033]0;${escapedTitle}\\007' >&2`);
    execSync(`printf '\\033]2;${escapedTitle}\\007' >&2`);
    execSync(`printf '\\033]30;${escapedTitle}\\007' >&2`);
    console.error(`🏷️ Tab title set to: "${title}"`);
  } catch (e) {
    console.error(`❌ Failed to set tab title: ${e}`);
  }
}
