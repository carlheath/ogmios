#!/usr/bin/env bun
/**
 * MCP Server Migration Script
 * Migrates servers from .mcp.json to Claude Code native configuration
 */

import { $ } from "bun";
import { homedir } from "node:os";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { writeFileSync, unlinkSync } from "node:fs";

const mcpConfig = await Bun.file(join(homedir(), ".claude", ".mcp.json")).json();

const servers = mcpConfig.mcpServers;

console.log(`\n🔄 Migrating ${Object.keys(servers).length} MCP servers to Claude Code...\n`);

// Skip searxng since it's already configured as HTTP
const skipServers = ["searxng"];

for (const [name, config] of Object.entries(servers)) {
  if (skipServers.includes(name)) {
    console.log(`⏭️  Skipping ${name} (already configured)`);
    continue;
  }

  const serverConfig = config as {
    command: string;
    args: string[];
    env?: Record<string, string>;
  };

  // Build the JSON config for add-json
  const jsonConfig = {
    command: serverConfig.command,
    args: serverConfig.args,
    ...(serverConfig.env && { env: serverConfig.env }),
  };

  // Validate server name against strict allowlist pattern
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
    console.log(`   ❌ ${name} skipped: invalid characters in server name`);
    continue;
  }

  const jsonStr = JSON.stringify(jsonConfig);

  // Write JSON config to temp file to avoid shell interpolation
  const tmpFile = join(tmpdir(), `mcp-migrate-${name}-${Date.now()}.json`);
  writeFileSync(tmpFile, jsonStr, { mode: 0o600 });

  console.log(`➡️  Adding ${name}...`);

  try {
    // Remove existing if present (ignore errors)
    await $`claude mcp remove ${name} 2>/dev/null`.quiet().nothrow();

    // Add the server via temp file (avoids shell injection via jsonStr)
    const result = await $`claude mcp add-json ${name} $(cat ${tmpFile})`.quiet();
    console.log(`   ✅ ${name} added`);
  } catch (error) {
    console.log(`   ❌ ${name} failed: ${error}`);
  } finally {
    try { unlinkSync(tmpFile); } catch {}
  }
}

console.log("\n📋 Verifying configuration...\n");
await $`claude mcp list`;

console.log("\n✅ Migration complete!");
console.log("⚠️  Restart Claude Code session for changes to take effect.\n");
