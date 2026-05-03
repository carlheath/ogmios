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

import { existsSync, statSync, readFileSync, appendFileSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { spawnSync } from 'child_process';
import { AGENT_VOICE_IDS } from './voice-mappings.ts';

const VOICE_SERVICE_LABEL = 'com.paivoice.server';

const OGMIOS_ENGLISH_VOICE = AGENT_VOICE_IDS['ogmios'];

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

  // Figlet "small" font — standard printable ASCII only.
  // No Unicode box-drawing (╔═║█╗╚╝) which renders as garbled blocks.
  const intro = `
      ___   ___ __  __ ___ ___  ___
     / _ \\ / __|  \\/  |_ _/ _ \\/ __|
    | (_) | (_ | |\\/| || | (_) \\__ \\
     \\___/ \\___|_|  |_|___\\___/|___/

        {{PRINCIPAL_NAME}} x {{DA_NAME}}  v4.0
        Research . Security . Innovation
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

async function probeHealth(timeoutMs = 800): Promise<boolean> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(
      `${process.env.VOICE_SERVER_URL || 'http://localhost:8888'}/health`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    clearTimeout(timeoutId);
    return false;
  }
}

function logVoiceIncident(reason: string): void {
  const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
  const logDir = join(paiDir, 'logs');
  try {
    mkdirSync(logDir, { recursive: true });
    appendFileSync(
      join(logDir, 'voice-server-incidents.jsonl'),
      JSON.stringify({ ts: new Date().toISOString(), reason }) + '\n'
    );
  } catch { /* never fail SessionStart on log write */ }
}

/**
 * Ensure voice server is reachable. If not, try to revive it via launchctl.
 * Returns true if server is healthy at exit, false otherwise.
 * User-visible warning written to stderr only on persistent failure.
 */
async function ensureVoiceServer(): Promise<boolean> {
  if (await probeHealth(600)) return true;

  logVoiceIncident('health-probe-failed-attempting-recovery');

  const uid = spawnSync('id', ['-u']).stdout.toString().trim();
  const plist = `${homedir()}/Library/LaunchAgents/${VOICE_SERVICE_LABEL}.plist`;

  // 1. Try bootstrap (loads service if not loaded; harmless error if already loaded)
  if (existsSync(plist)) {
    spawnSync('launchctl', ['bootstrap', `gui/${uid}`, plist], { timeout: 3000 });
  }

  // 2. Kickstart -k (force-restart whether it was just loaded or was loaded-but-stuck)
  spawnSync('launchctl', ['kickstart', '-k', `gui/${uid}/${VOICE_SERVICE_LABEL}`], {
    timeout: 3000
  });

  // Cold-start of Bun + voice-server can take 3-4s. Probe up to ~5s before giving up.
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 500));
    if (await probeHealth(400)) {
      logVoiceIncident('recovery-succeeded');
      return true;
    }
  }

  logVoiceIncident('recovery-failed');
  process.stderr.write(
    `\n⚠️  VOICE OFFLINE — ${VOICE_SERVICE_LABEL} did not respond on :8888.\n` +
    `   Check: launchctl print gui/${uid}/${VOICE_SERVICE_LABEL}\n` +
    `   Logs:  ~/.claude/voice-server/logs/voice-server-error.log\n\n`
  );
  return false;
}

async function playStartupVoice(): Promise<boolean> {
  const message = getRandomStartupQuote();

  // Detached fire-and-forget via the `say` script. Survives parent-process exit
  // — earlier fetch+AbortController approach occasionally lost the request to
  // the wire when SessionStart hook chain exited before localhost flush.
  try {
    const { spawn } = await import('child_process');
    const sayPath = join(process.env.PAI_DIR || join(homedir(), '.claude'), 'scripts/say');
    const child = spawn(sayPath, [message], {
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
    console.error(`Voice (detached): "${message}"`);
    return true;
  } catch (e: any) {
    console.error(`Voice spawn failed (skipped): ${e?.message || e}`);
    return false;
  }
}

function outputReadyProtocol(): void {
  const daName = process.env.DA || 'Ogmios';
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

  // Show ASCII banner
  showAsciiIntro();

  // Set tab title
  const daName = process.env.DA || 'AI Assistant';
  setTabTitle(`${daName} Ready`);

  // Verify voice server is up; auto-recover via launchctl if not.
  await ensureVoiceServer();

  // Play startup voice (waits max 300ms for request to be sent)
  await playStartupVoice();

  // Output READY protocol instruction (captured by Claude Code)
  outputReadyProtocol();

  // Verify stop-hook
  checkStopHook();

  // Performance
  const elapsed = Date.now() - startTime;
  if (elapsed > 500) {
    console.error(`Init: ${elapsed}ms (slow)`);
  }

  process.exit(0);
}

main();
