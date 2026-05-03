/**
 * Send voice notifications to the local notification server
 */

import { getVoiceId, toEnglishForVoice } from '../voice-mappings.ts';

const NOTIFY_URL = `${process.env.VOICE_SERVER_URL || 'http://localhost:8888'}/notify`;

/**
 * Pre-sanitize message to avoid voice-server validateInput rejection.
 * Server still applies its own sanitize/validate; this is defense-in-depth so a
 * stray backtick or angle bracket doesn't silence voice entirely.
 * Strips shell metachars and path-traversal patterns; replaces them with space.
 */
function presanitize(input: string): string {
  return input
    .replace(/<script/gi, 'script')
    .replace(/\.\.\//g, '')
    .replace(/[;&|><`$\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 500);
}

/**
 * Send a voice notification with automatic English translation and voice selection
 */
export async function sendVoiceNotification(
  message: string,
  agentType: string = ''
): Promise<void> {
  const voiceId = getVoiceId(agentType, message);
  const englishMessage = presanitize(toEnglishForVoice(message));

  console.error(`🔊 Voice: "${englishMessage}" [voice: ${voiceId}, agent: ${agentType || 'ogmios'}]`);

  try {
    await fetch(NOTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: englishMessage, voice_id: voiceId }),
    });
  } catch (err: any) {
    console.error(`⚠️ Voice notification failed (server down?): ${err.message || err}`);
  }
}

/**
 * Send a voice notification with explicit agent name for subagent hooks
 */
export async function sendAgentVoiceNotification(
  message: string,
  agentType: string,
  voiceId: string
): Promise<void> {
  const agentName = agentType.charAt(0).toUpperCase() + agentType.slice(1);

  try {
    await fetch(NOTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${agentName} Agent`,
        message,
        voice_enabled: true,
        agent_type: agentType,
        voice_id: voiceId,
      }),
    });
    console.error(`✅ Sent: [${agentName}] ${message}`);
  } catch (e) {
    console.error('Failed to send notification:', e);
  }
}
