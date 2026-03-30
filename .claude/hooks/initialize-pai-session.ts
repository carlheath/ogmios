#!/usr/bin/env bun

/**
 * initialize-pai-session.ts
 *
 * Session initialization: ASCII banner + tab title + startup voice + stop-hook check.
 *
 * Runs AFTER load-core-context.ts in SessionStart sequence.
 *
 * BANNER: Uses figlet "small" font (standard ASCII only, no Unicode box-drawing).
 * VOICE: Uses AbortController with 300ms timeout to ensure request is sent
 *        to voice server without blocking for full audio playback response (~3s).
 */

import { existsSync, statSync, readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { AGENT_VOICE_IDS } from './voice-mappings.ts';

const PRIMARY_VOICE = AGENT_VOICE_IDS[process.env.DA || 'primary'] || AGENT_VOICE_IDS['default'];

function getRandomStartupQuote(): string {
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  const quotesPath = join(paiDir, 'hooks/startup-quotes.json');

  try {
    const quotes = JSON.parse(readFileSync(quotesPath, 'utf-8'));
    return quotes[Math.floor(Math.random() * quotes.length)];
  } catch (e) {
    return 'Ready when you need me';
  }
}

function showAsciiIntro() {
  const date = new Date().toISOString().split('T')[0];
  const daName = process.env.DA || '<YOUR_AI_NAME>';
  const tagline = '<YOUR_TAGLINE>';

  // Figlet "small" font -- standard printable ASCII only.
  // No Unicode box-drawing which renders as garbled blocks.
  const intro = `
      ___   ___       _   _
     |   \\ / __|     / | (_)
     | |) | (__  _  | |  _
     |___/ \\___||_| |_| (_)

        <YOUR_NAME> x ${daName}  v4.0
        ${tagline}
        ${date}
`;

  process.stderr.write(intro);
}

function setTabTitle(title: string): void {
  process.stderr.write(`\x1b]0;${title}\x07`);
  process.stderr.write(`\x1b]2;${title}\x07`);
  process.stderr.write(`\x1b]30;${title}\x07`);
}

function checkStopHook(): boolean {
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  const stopHookPath = join(paiDir, 'hooks/stop-hook.ts');

  if (!existsSync(stopHookPath)) {
    console.error(`Stop-hook not found: ${stopHookPath}`);
    return false;
  }

  try {
    const stats = statSync(stopHookPath);
    const isExecutable = !!(stats.mode & 0o111);
    if (!isExecutable) {
      console.error(`Stop-hook not executable: chmod +x hooks/stop-hook.ts`);
      return false;
    }
    return true;
  } catch (e) {
    console.error('Error checking stop-hook:', e);
    return false;
  }
}

async function playStartupVoice(): Promise<boolean> {
  const message = getRandomStartupQuote();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 300);

  try {
    await fetch(`${process.env.VOICE_SERVER_URL || 'http://localhost:8888'}/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message,
        voice_id: PRIMARY_VOICE
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    console.error(`Voice: "${message}"`);
    return true;
  } catch (e: any) {
    clearTimeout(timeoutId);
    if (e?.name === 'AbortError') {
      console.error(`Voice (sent): "${message}"`);
      return true;
    }
    console.error('Voice server not available (skipped)');
    return false;
  }
}

function outputReadyProtocol(): void {
  const daName = process.env.DA || '<YOUR_AI_NAME>';
  const date = new Date().toISOString().split('T')[0];

  const readyProtocol = `
=== SESSION INITIALIZED ===
${daName} initialized: ${date}
First-response enforcement active via UserPromptSubmit hook.
=== END SESSION INITIALIZED ===
`;

  console.log(readyProtocol);
}

async function main() {
  const startTime = Date.now();

  // Skip for subagents
  const claudeProjectDir = process.env.CLAUDE_PROJECT_DIR || '';
  const isSubagent = claudeProjectDir.includes('/.claude/agents/') ||
                    process.env.CLAUDE_AGENT_TYPE !== undefined;

  if (isSubagent) {
    process.exit(0);
  }

  showAsciiIntro();

  const daName = process.env.DA || 'AI Assistant';
  setTabTitle(`${daName} Ready`);

  await playStartupVoice();

  outputReadyProtocol();

  checkStopHook();

  const elapsed = Date.now() - startTime;
  if (elapsed > 500) {
    console.error(`Init: ${elapsed}ms (slow)`);
  }

  process.exit(0);
}

main();
