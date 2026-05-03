#!/usr/bin/env bun
/**
 * ogmios-health-check.ts
 *
 * Self-monitoring orchestrator. Runs daily checks every invocation and
 * weekly checks on Sundays (or when last weekly run was >7 days ago).
 *
 * Outputs:
 *   - Append JSONL entry to ~/.claude/logs/health-checks.jsonl
 *   - Overwrite ~/.claude/logs/last-health-check.md with human-readable report
 *   - On critical issue: send voice notification
 *
 * Invocation:
 *   bun run ~/.claude/scripts/ogmios-health-check.ts          # auto mode
 *   bun run ~/.claude/scripts/ogmios-health-check.ts --weekly # force weekly
 *   bun run ~/.claude/scripts/ogmios-health-check.ts --quiet  # no voice on OK
 */

import { existsSync, readFileSync, appendFileSync, writeFileSync, mkdirSync, statSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { spawnSync } from 'child_process';

const PAI_DIR = process.env.PAI_DIR || join(homedir(), '.claude');
const LOG_DIR = join(PAI_DIR, 'logs');
const LEARNINGS_DIR = join(PAI_DIR, 'memory', 'learnings');
const VOICE_URL = process.env.VOICE_SERVER_URL || 'http://localhost:8888';
const HEALTH_LOG = join(LOG_DIR, 'health-checks.jsonl');
const LATEST_REPORT = join(LOG_DIR, 'last-health-check.md');

type Status = 'ok' | 'warn' | 'fail';

interface CheckResult {
  name: string;
  status: Status;
  detail: string;
  meta?: Record<string, unknown>;
}

interface RunRecord {
  timestamp: string;
  mode: 'daily' | 'weekly';
  duration_ms: number;
  summary: { ok: number; warn: number; fail: number };
  checks: CheckResult[];
}

// ─── Utilities ─────────────────────────────────────────────────────────────

function readLastWeeklyTimestamp(): number {
  if (!existsSync(HEALTH_LOG)) return 0;
  try {
    const lines = readFileSync(HEALTH_LOG, 'utf-8').split('\n').filter(l => l.trim());
    for (let i = lines.length - 1; i >= 0; i--) {
      try {
        const rec = JSON.parse(lines[i]) as RunRecord;
        if (rec.mode === 'weekly') return new Date(rec.timestamp).getTime();
      } catch { continue; }
    }
  } catch { /* ignore */ }
  return 0;
}

async function fetchWithTimeout(url: string, ms: number): Promise<Response | null> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  try {
    const r = await fetch(url, { signal: controller.signal });
    clearTimeout(t);
    return r;
  } catch {
    clearTimeout(t);
    return null;
  }
}

function runCmd(cmd: string, args: string[], timeoutMs = 5000): { stdout: string; stderr: string; code: number | null } {
  const r = spawnSync(cmd, args, { timeout: timeoutMs, encoding: 'utf-8' });
  return {
    stdout: (r.stdout || '').toString(),
    stderr: (r.stderr || '').toString(),
    code: r.status,
  };
}

// ─── Daily checks ──────────────────────────────────────────────────────────

async function checkVoiceServer(): Promise<CheckResult> {
  const r = await fetchWithTimeout(`${VOICE_URL}/health`, 1500);
  if (!r) return { name: 'voice-server', status: 'fail', detail: 'No response on /health' };
  if (!r.ok) return { name: 'voice-server', status: 'fail', detail: `HTTP ${r.status}` };
  try {
    const body = (await r.json()) as { api_key_configured?: boolean; default_voice_id?: string };
    if (!body.api_key_configured) {
      return { name: 'voice-server', status: 'warn', detail: 'Up but ElevenLabs API key missing' };
    }
    return { name: 'voice-server', status: 'ok', detail: `Up, voice ${body.default_voice_id}` };
  } catch {
    return { name: 'voice-server', status: 'warn', detail: 'Up but health body malformed' };
  }
}

async function checkVoiceServerWithRecovery(): Promise<CheckResult> {
  const first = await checkVoiceServer();
  if (first.status === 'ok') return first;

  // Attempt self-heal via launchctl kickstart (mirrors SessionStart recovery).
  console.error(`[health] voice-server ${first.status}: ${first.detail} — attempting kickstart`);
  const uid = runCmd('id', ['-u']).stdout.trim();
  const kick = runCmd('launchctl', ['kickstart', '-k', `gui/${uid}/com.paivoice.server`], 5000);
  const kickOk = kick.code === 0;

  // Give the server time to bind the socket again.
  await new Promise(r => setTimeout(r, 2500));

  const second = await checkVoiceServer();
  const meta = {
    self_heal_attempted: true,
    kickstart_exit_code: kick.code,
    original_status: first.status,
    original_detail: first.detail,
  };

  if (second.status === 'ok') {
    return {
      ...second,
      detail: `${second.detail} (self-healed via kickstart; was: ${first.detail})`,
      meta: { ...meta, self_healed: true },
    };
  }

  const recoveryNote = kickOk ? 'kickstart ran but server still down' : `kickstart failed (exit ${kick.code})`;
  return {
    ...second,
    detail: `${second.detail} — ${recoveryNote}`,
    meta: { ...meta, self_healed: false },
  };
}

function checkVoiceServerPort(): CheckResult {
  const r = runCmd('lsof', ['-nP', '-iTCP:8888', '-sTCP:LISTEN']);
  if (!r.stdout.trim()) return { name: 'voice-port', status: 'fail', detail: 'Port 8888 not bound' };
  if (r.stdout.includes('127.0.0.1:8888')) {
    return { name: 'voice-port', status: 'ok', detail: 'Bound to loopback (secure)' };
  }
  if (r.stdout.includes('*:8888')) {
    return { name: 'voice-port', status: 'warn', detail: 'Bound to 0.0.0.0 (public — should be 127.0.0.1)' };
  }
  return { name: 'voice-port', status: 'ok', detail: 'Bound' };
}

function checkHookFailures(): CheckResult {
  const path = join(LEARNINGS_DIR, 'hook-failures.jsonl');
  if (!existsSync(path)) return { name: 'hook-failures', status: 'ok', detail: 'No log yet (clean)' };
  const cutoff = Date.now() - 7 * 86400 * 1000;
  let count = 0;
  const byHook: Record<string, number> = {};
  try {
    const lines = readFileSync(path, 'utf-8').split('\n').filter(l => l.trim());
    for (const line of lines) {
      try {
        const rec = JSON.parse(line) as { timestamp: string; hook: string };
        if (new Date(rec.timestamp).getTime() >= cutoff) {
          count++;
          byHook[rec.hook] = (byHook[rec.hook] || 0) + 1;
        }
      } catch { /* skip malformed */ }
    }
  } catch { /* ignore */ }
  if (count === 0) return { name: 'hook-failures', status: 'ok', detail: 'No failures in 7d' };
  const summary = Object.entries(byHook).map(([h, c]) => `${h}×${c}`).join(', ');
  if (count >= 5) return { name: 'hook-failures', status: 'fail', detail: `${count} failures in 7d: ${summary}` };
  return { name: 'hook-failures', status: 'warn', detail: `${count} failures in 7d: ${summary}` };
}

function checkVault(): CheckResult {
  const vault = process.env.VAULT_PATH || join(homedir(), 'Obsidian', 'Vault');
  if (!existsSync(vault)) return { name: 'vault', status: 'fail', detail: `Not found: ${vault}` };
  return { name: 'vault', status: 'ok', detail: `Reachable at ${vault}` };
}

function checkDisk(): CheckResult {
  const r = runCmd('df', ['-h', homedir()]);
  const m = r.stdout.match(/(\d+(?:\.\d+)?)([KMGT])i?\s+(\d+)%/);
  if (!m) return { name: 'disk', status: 'warn', detail: 'Could not parse df output' };
  const pct = parseInt(m[3], 10);
  if (pct >= 95) return { name: 'disk', status: 'fail', detail: `Home ${pct}% full` };
  if (pct >= 85) return { name: 'disk', status: 'warn', detail: `Home ${pct}% full` };
  return { name: 'disk', status: 'ok', detail: `Home ${pct}% full` };
}

function checkLaunchAgent(): CheckResult {
  const uid = runCmd('id', ['-u']).stdout.trim();
  const r = runCmd('launchctl', ['print', `gui/${uid}/com.paivoice.server`]);
  if (r.code !== 0) return { name: 'voice-launchagent', status: 'fail', detail: 'com.paivoice.server not loaded' };
  if (r.stdout.includes('state = running')) return { name: 'voice-launchagent', status: 'ok', detail: 'Loaded and running' };
  return { name: 'voice-launchagent', status: 'warn', detail: 'Loaded but not running' };
}

function checkVoiceLogSize(): CheckResult {
  const path = join(PAI_DIR, 'voice-server', 'logs', 'voice-server.log');
  if (!existsSync(path)) return { name: 'voice-log-size', status: 'ok', detail: 'No log yet' };
  try {
    const sz = statSync(path).size;
    const mb = sz / (1024 * 1024);
    if (mb >= 100) return { name: 'voice-log-size', status: 'fail', detail: `${mb.toFixed(1)}MB — needs rotation now` };
    if (mb >= 25) return { name: 'voice-log-size', status: 'warn', detail: `${mb.toFixed(1)}MB — consider rotating soon` };
    return { name: 'voice-log-size', status: 'ok', detail: `${mb.toFixed(1)}MB` };
  } catch {
    return { name: 'voice-log-size', status: 'warn', detail: 'Could not stat log' };
  }
}

// ─── Weekly checks (network-dependent, slower) ─────────────────────────────

function checkBrewOutdated(): CheckResult {
  const r = runCmd('/opt/homebrew/bin/brew', ['outdated', '--quiet'], 30000);
  if (r.code !== 0) return { name: 'brew-outdated', status: 'warn', detail: 'brew outdated failed' };
  const pkgs = r.stdout.trim().split('\n').filter(Boolean);
  if (pkgs.length === 0) return { name: 'brew-outdated', status: 'ok', detail: 'All brew packages current' };
  if (pkgs.length <= 5) return { name: 'brew-outdated', status: 'ok', detail: `${pkgs.length} outdated: ${pkgs.join(', ')}` };
  return { name: 'brew-outdated', status: 'warn', detail: `${pkgs.length} outdated brew packages — run: brew upgrade` };
}

function checkBunVersion(): CheckResult {
  const r = runCmd('/opt/homebrew/bin/bun', ['--version'], 3000);
  const v = r.stdout.trim();
  if (!v) return { name: 'bun-version', status: 'warn', detail: 'Could not read bun version' };
  return { name: 'bun-version', status: 'ok', detail: `bun ${v} (manual: bun upgrade to update)` };
}

function checkClaudeCodeVersion(): CheckResult {
  const r = runCmd(process.env.CLAUDE_BIN || 'claude', ['--version'], 5000);
  const v = r.stdout.trim() || r.stderr.trim();
  if (!v) {
    const r2 = runCmd('npm', ['list', '-g', '@anthropic-ai/claude-code'], 5000);
    return { name: 'claude-code-version', status: 'ok', detail: r2.stdout.split('\n').find(l => l.includes('claude')) || 'installed' };
  }
  return { name: 'claude-code-version', status: 'ok', detail: v };
}

// ─── Orchestration ─────────────────────────────────────────────────────────

async function runDailyChecks(): Promise<CheckResult[]> {
  return [
    await checkVoiceServerWithRecovery(),
    checkVoiceServerPort(),
    checkLaunchAgent(),
    checkHookFailures(),
    checkVault(),
    checkDisk(),
    checkVoiceLogSize(),
  ];
}

function runWeeklyChecks(): CheckResult[] {
  return [
    checkBrewOutdated(),
    checkBunVersion(),
    checkClaudeCodeVersion(),
  ];
}

function summarize(results: CheckResult[]): { ok: number; warn: number; fail: number } {
  return results.reduce(
    (acc, r) => ({ ...acc, [r.status]: acc[r.status] + 1 }),
    { ok: 0, warn: 0, fail: 0 }
  );
}

function writeMarkdownReport(record: RunRecord): void {
  const icon = (s: Status) => s === 'ok' ? '✅' : s === 'warn' ? '⚠️ ' : '❌';
  const lines: string[] = [];
  lines.push(`# Ogmios health check — ${record.timestamp}`);
  lines.push('');
  lines.push(`**Mode:** ${record.mode} · **Duration:** ${record.duration_ms}ms`);
  lines.push(`**Summary:** ${record.summary.ok} ok · ${record.summary.warn} warn · ${record.summary.fail} fail`);
  lines.push('');
  lines.push('| Check | Status | Detail |');
  lines.push('|-------|--------|--------|');
  for (const c of record.checks) {
    lines.push(`| ${c.name} | ${icon(c.status)} ${c.status} | ${c.detail} |`);
  }
  lines.push('');
  lines.push(`_Next scheduled run: tomorrow 09:00. Manual run: \`bun run ~/.claude/scripts/ogmios-health-check.ts\`_`);
  writeFileSync(LATEST_REPORT, lines.join('\n'));
}

async function announceVoice(text: string): Promise<void> {
  await fetchWithTimeout(`${VOICE_URL}/notify`, 800).catch(() => null);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 800);
  try {
    await fetch(`${VOICE_URL}/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, voice_id: 'JBFqnCBsd6RMkjVDRZzb', voice_enabled: true }),
      signal: ctrl.signal,
    });
  } catch { /* fire-and-forget */ }
  clearTimeout(t);
}

async function main() {
  const startTs = Date.now();
  const args = new Set(process.argv.slice(2));
  const quiet = args.has('--quiet');

  const lastWeekly = readLastWeeklyTimestamp();
  const weeklyDue = args.has('--weekly') || (Date.now() - lastWeekly) > 6.5 * 86400 * 1000;

  const dailyResults = await runDailyChecks();
  const weeklyResults = weeklyDue ? runWeeklyChecks() : [];
  const allResults = [...dailyResults, ...weeklyResults];

  const record: RunRecord = {
    timestamp: new Date().toISOString(),
    mode: weeklyDue ? 'weekly' : 'daily',
    duration_ms: Date.now() - startTs,
    summary: summarize(allResults),
    checks: allResults,
  };

  mkdirSync(LOG_DIR, { recursive: true });
  appendFileSync(HEALTH_LOG, JSON.stringify(record) + '\n');
  writeMarkdownReport(record);

  // Console output (visible if run interactively)
  console.log(`Ogmios health check (${record.mode}): ${record.summary.ok} ok, ${record.summary.warn} warn, ${record.summary.fail} fail`);
  for (const c of allResults) {
    const sym = c.status === 'ok' ? '✓' : c.status === 'warn' ? '⚠' : '✗';
    console.log(`  ${sym} ${c.name}: ${c.detail}`);
  }
  console.log(`Report: ${LATEST_REPORT}`);

  // Voice on issues
  if (record.summary.fail > 0 && !quiet) {
    await announceVoice(`Health check found ${record.summary.fail} critical issues. See log.`);
  } else if (record.summary.warn > 0 && !quiet && weeklyDue) {
    await announceVoice(`Weekly health check complete. ${record.summary.warn} warnings.`);
  }
}

main().catch(e => {
  console.error('Health check fatal error:', e);
  process.exit(1);
});
