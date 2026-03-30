/**
 * Send voice notifications to the local notification server
 */

import { getVoiceId, toEnglishForVoice } from '../voice-mappings.ts';

const NOTIFY_URL = `${process.env.VOICE_SERVER_URL || 'http://localhost:8888'}/notify`;

/**
 * Send a voice notification with automatic English translation and voice selection
 */
export async function sendVoiceNotification(
  message: string,
  agentType: string = ''
): Promise<void> {
  const voiceId = getVoiceId(agentType, message);
  const englishMessage = toEnglishForVoice(message);

  console.error(`🔊 Voice: "${englishMessage}" [voice: ${voiceId}, agent: ${agentType || 'primary'}]`);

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
