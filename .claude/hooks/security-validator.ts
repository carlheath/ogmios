#!/usr/bin/env bun
/**
 * security-validator.ts
 *
 * PreToolUse hook that validates Bash commands against security patterns.
 * Reads patterns from patterns.yaml, checks allowlist first, then patterns.
 *
 * Exit codes:
 *   0 = allow (command is safe or allowlisted)
 *   2 = block (command matches a block pattern)
 *
 * Kill switch: DISABLE_SECURITY_VALIDATOR=1
 *
 * Triggers: PreToolUse (matcher: "Bash")
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface HookInput {
  tool_name: string;
  tool_input: {
    command: string;
    description?: string;
  };
}

interface Pattern {
  id: string;
  pattern: string;
  severity: 'block' | 'warn';
  message: string;
}

interface PatternsConfig {
  patterns: Pattern[];
  allowlist: string[];
}

// Kill switch
if (process.env.DISABLE_SECURITY_VALIDATOR === '1') {
  process.exit(0);
}

// Read stdin (hook input)
const input: HookInput = JSON.parse(readFileSync('/dev/stdin', 'utf-8'));

// Only process Bash commands
if (input.tool_name !== 'Bash') {
  process.exit(0);
}

const command = input.tool_input?.command;
if (!command) {
  process.exit(0);
}

// Load patterns
const patternsPath = join(homedir(), '.claude', 'hooks', 'patterns.yaml');
let config: PatternsConfig;

try {
  const raw = readFileSync(patternsPath, 'utf-8');
  config = parseSimpleYaml(raw);
} catch (e) {
  // If patterns file is missing or unparseable, allow (fail-open)
  process.stderr.write(`security-validator: could not load patterns.yaml: ${e}\n`);
  process.exit(0);
}

// Extract the base command (first word, ignoring env vars and redirects)
const baseCommand = extractBaseCommand(command);

// Check allowlist
if (config.allowlist.some(allowed => baseCommand === allowed || baseCommand.startsWith(allowed + ' '))) {
  const criticalPatterns = config.patterns.filter(p =>
    p.severity === 'block' && ['rm-recursive-root', 'rm-claude-dir', 'dd-device-write', 'mkfs-format',
      'curl-pipe-bash', 'wget-pipe-bash', 'env-to-remote', 'git-add-env', 'git-add-claude',
      'git-force-push-main'].includes(p.id)
  );

  for (const pat of criticalPatterns) {
    const regex = new RegExp(pat.pattern);
    if (regex.test(command)) {
      process.stderr.write(`BLOCKED: ${pat.message}\n`);
      process.exit(2);
    }
  }

  process.exit(0);
}

// Check all patterns against full command
for (const pat of config.patterns) {
  const regex = new RegExp(pat.pattern);
  if (regex.test(command)) {
    if (pat.severity === 'block') {
      process.stderr.write(`BLOCKED: ${pat.message}\n`);
      process.exit(2);
    } else {
      process.stderr.write(`WARNING: ${pat.message}\n`);
    }
  }
}

// No patterns matched
process.exit(0);

// --- Helper functions ---

function extractBaseCommand(cmd: string): string {
  let stripped = cmd.replace(/^(\s*\w+=\S+\s+)*/g, '').trim();
  if (stripped.startsWith('sudo ')) {
    stripped = stripped.slice(5).trim();
  }
  const firstSpace = stripped.indexOf(' ');
  if (firstSpace === -1) return stripped;

  const firstWord = stripped.slice(0, firstSpace);
  if (firstWord === 'git') {
    const rest = stripped.slice(firstSpace + 1).trim();
    const secondSpace = rest.indexOf(' ');
    const subcommand = secondSpace === -1 ? rest : rest.slice(0, secondSpace);
    return `git ${subcommand}`;
  }

  return firstWord;
}

function parseSimpleYaml(raw: string): PatternsConfig {
  const patterns: Pattern[] = [];
  const allowlist: string[] = [];

  let section = '';
  let current: Partial<Pattern> = {};

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();

    if (trimmed.startsWith('#') || trimmed === '') continue;

    if (trimmed === 'patterns:') {
      section = 'patterns';
      continue;
    }
    if (trimmed === 'allowlist:') {
      section = 'allowlist';
      continue;
    }

    if (section === 'allowlist') {
      const match = trimmed.match(/^-\s+'([^']*)'$/);
      if (match) {
        allowlist.push(match[1]);
      }
      continue;
    }

    if (section === 'patterns') {
      if (trimmed.startsWith('- id:')) {
        if (current.id) {
          patterns.push(current as Pattern);
        }
        current = { id: trimmed.slice(5).trim() };
        continue;
      }

      const kvMatch = trimmed.match(/^(\w+):\s+'([^']*)'$/);
      if (kvMatch) {
        const [, key, value] = kvMatch;
        (current as any)[key] = value;
        continue;
      }

      const kvMatch2 = trimmed.match(/^(\w+):\s+"([^"]*)"$/);
      if (kvMatch2) {
        const [, key, value] = kvMatch2;
        (current as any)[key] = value;
        continue;
      }

      const kvMatch3 = trimmed.match(/^(\w+):\s+(\S+)$/);
      if (kvMatch3) {
        const [, key, value] = kvMatch3;
        (current as any)[key] = value;
        continue;
      }
    }
  }

  if (current.id) {
    patterns.push(current as Pattern);
  }

  return { patterns, allowlist };
}
