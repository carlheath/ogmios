#!/usr/bin/env bun
/**
 * Ogmios v3 bootstrap
 *
 * Replaces {{PLACEHOLDERS}} in ~/.claude config files with user-provided values.
 * Idempotent — safe to re-run.
 *
 * Usage:
 *   bun bootstrap.ts
 *   bun bootstrap.ts --reset    # re-run with fresh prompts
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const CLAUDE_DIR = join(homedir(), '.claude');
const CONFIG_FILE = join(CLAUDE_DIR, '.bootstrap-config.json');

interface Config {
  PRINCIPAL_NAME: string;
  DA_NAME: string;
  DA_VOICE_ID: string;
  PRIMARY_LANGUAGE: string;
  VAULT_PATH: string;
}

const DEFAULTS: Config = {
  PRINCIPAL_NAME: 'the user',
  DA_NAME: 'Ogmios',
  DA_VOICE_ID: '',
  PRIMARY_LANGUAGE: 'en',
  VAULT_PATH: '',
};

async function prompt(question: string, fallback: string): Promise<string> {
  process.stdout.write(`${question} [${fallback}]: `);
  for await (const line of console as any) {
    return (line as string).trim() || fallback;
  }
  return fallback;
}

async function main() {
  const reset = process.argv.includes('--reset');

  let config: Config;
  if (existsSync(CONFIG_FILE) && !reset) {
    config = JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
    console.log('\nFound existing bootstrap config. Use --reset to redo prompts.\n');
    console.log(JSON.stringify(config, null, 2));
  } else {
    console.log('\nWelcome to Ogmios v3 bootstrap.\n');
    console.log('A few questions to personalise your install. Press Enter to accept defaults.\n');

    config = { ...DEFAULTS };
    config.PRINCIPAL_NAME = await prompt('Your name', DEFAULTS.PRINCIPAL_NAME);
    config.DA_NAME = await prompt('AI assistant name', DEFAULTS.DA_NAME);
    config.PRIMARY_LANGUAGE = await prompt('Primary language (en/sv/de/...)', DEFAULTS.PRIMARY_LANGUAGE);
    config.VAULT_PATH = await prompt('Obsidian vault path (or empty)', DEFAULTS.VAULT_PATH);
    config.DA_VOICE_ID = await prompt('ElevenLabs voice ID for voice notifications (or empty)', DEFAULTS.DA_VOICE_ID);

    writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
    console.log(`\nConfig saved to ${CONFIG_FILE}`);
  }

  // Apply substitutions to all .md files in ~/.claude
  console.log('\nApplying placeholder substitutions...');

  const replacements: Record<string, string> = {
    '{{PRINCIPAL_NAME:-the user}}': config.PRINCIPAL_NAME || DEFAULTS.PRINCIPAL_NAME,
    '{{PRINCIPAL_NAME}}': config.PRINCIPAL_NAME || DEFAULTS.PRINCIPAL_NAME,
    '{{DA_NAME:-Ogmios}}': config.DA_NAME || DEFAULTS.DA_NAME,
    '{{DA_NAME}}': config.DA_NAME || DEFAULTS.DA_NAME,
    '{{VAULT_PATH}}': config.VAULT_PATH || '~/Obsidian/Vault',
    '{{DA_VOICE_ID}}': config.DA_VOICE_ID,
    '{{PRIMARY_LANGUAGE}}': config.PRIMARY_LANGUAGE || 'en',
  };

  let filesModified = 0;
  function walk(dir: string) {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      const stat = statSync(path);
      if (stat.isDirectory()) {
        if (entry === 'node_modules' || entry === '.git') continue;
        walk(path);
      } else if (entry.endsWith('.md') || entry.endsWith('.json')) {
        let content = readFileSync(path, 'utf-8');
        const original = content;
        for (const [placeholder, value] of Object.entries(replacements)) {
          content = content.split(placeholder).join(value);
        }
        if (content !== original) {
          writeFileSync(path, content);
          filesModified++;
        }
      }
    }
  }

  if (existsSync(CLAUDE_DIR)) {
    walk(CLAUDE_DIR);
  }

  // Update settings.json env section
  const settingsPath = join(CLAUDE_DIR, 'settings.json');
  if (existsSync(settingsPath)) {
    const settings = JSON.parse(readFileSync(settingsPath, 'utf-8'));
    settings.env = settings.env || {};
    if (config.DA_NAME) settings.env.DA = config.DA_NAME;
    if (config.DA_VOICE_ID) settings.env.DA_VOICE_ID = config.DA_VOICE_ID;
    writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  }

  // Write/update .env if voice ID provided
  if (config.DA_VOICE_ID) {
    const envPath = join(CLAUDE_DIR, '.env');
    let envContent = existsSync(envPath) ? readFileSync(envPath, 'utf-8') : '';
    if (!envContent.includes('DA_VOICE_ID=')) {
      envContent += `\nDA_VOICE_ID=${config.DA_VOICE_ID}\n`;
      writeFileSync(envPath, envContent);
    }
  }

  console.log(`\n✓ Bootstrap complete. ${filesModified} files updated.`);
  console.log(`\nConfig saved at: ${CONFIG_FILE}`);
  console.log('Re-run with --reset to change values.');
}

main().catch((err) => {
  console.error('Bootstrap failed:', err);
  process.exit(1);
});
