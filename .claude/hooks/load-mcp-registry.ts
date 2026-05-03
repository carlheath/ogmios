#!/usr/bin/env bun

/**
 * load-mcp-registry.ts
 *
 * Loads MCP tool registry at session start instead of full tool schemas.
 * This implements lazy-loading for MCP tools:
 * - Session start: ~1KB registry (tool names + descriptions)
 * - On-demand: Full MCP activated when needed
 *
 * Context savings: ~150k tokens → ~1.5k tokens
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

interface MCPServer {
  description: string;
  triggers: string[];
  tools: string[];
  token_estimate: number;
}

interface MCPRegistry {
  _meta: {
    description: string;
    updated: string;
    source: string;
  };
  servers: Record<string, MCPServer>;
}

function formatRegistry(registry: MCPRegistry): string {
  const lines: string[] = [
    '# MCP TOOL REGISTRY (On-Demand via CLI)',
    '',
    `Updated: ${registry._meta.updated}`,
    '',
    '## How to Use MCP Tools On-Demand',
    '',
    'MCP tools are available via ToolSearch (deferred loading).',
    'Use ToolSearch to find and load tools before calling them.',
    '',
    '**Examples:**',
    '```',
    '# AI web search',
    'ToolSearch: "+exa web search" → mcp__exa__web_search_exa',
    '',
    '# Text-to-speech',
    'ToolSearch: "+elevenlabs speech" → mcp__elevenlabs__*',
    '',
    '# Find tools by keyword',
    'ToolSearch: "github pull request"',
    '```',
    '',
    '## Available MCP Servers',
    ''
  ];

  // Sort by token estimate (smallest first for reference)
  const sorted = Object.entries(registry.servers)
    .sort((a, b) => a[1].token_estimate - b[1].token_estimate);

  for (const [name, server] of sorted) {
    lines.push(`### ${name} (~${server.token_estimate.toLocaleString()} tokens)`);
    lines.push(`${server.description}`);
    lines.push(`Triggers: ${server.triggers.slice(0, 4).join(', ')}`);
    lines.push('');
  }

  lines.push('---');
  lines.push(`Total available: ${Object.keys(registry.servers).length} servers`);
  lines.push(`Est. full load: ~${Object.values(registry.servers).reduce((sum, s) => sum + s.token_estimate, 0).toLocaleString()} tokens`);

  return lines.join('\n');
}

async function main() {
  try {
    // Skip for subagent sessions
    const isSubagent = process.env.CLAUDE_AGENT_TYPE !== undefined;
    if (isSubagent) {
      process.exit(0);
    }

    const paiDir = process.env.PAI_DIR || join(homedir(), '.claude');
    const registryPath = join(paiDir, 'mcp-registry.json');

    if (!existsSync(registryPath)) {
      console.error('⚠️ MCP registry not found, skipping lazy-loading');
      process.exit(0);
    }

    const content = readFileSync(registryPath, 'utf-8');
    const registry: MCPRegistry = JSON.parse(content);

    const formatted = formatRegistry(registry);

    // Output as system-reminder
    const message = `<system-reminder>
${formatted}
</system-reminder>`;

    console.log(message);
    console.error(`✅ MCP registry loaded: ${Object.keys(registry.servers).length} servers indexed (~1.5k tokens vs ~150k)`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error in load-mcp-registry hook:', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('load-mcp-registry', error);
    process.exit(0);
  }
}

main();
