#!/usr/bin/env bun
/**
 * smart-read-interceptor.ts
 *
 * Pre-Read hook that intercepts file reads and:
 * 1. Warns about large files (>50KB)
 * 2. Suggests cached markdown versions for PDF/Word/PPT/Excel
 * 3. Recommends summary versions for very large files
 * 4. Suggests subagent delegation for context isolation
 *
 * Triggers: PreToolUse (matcher: "Read")
 */

import { existsSync, statSync } from 'fs';
import { join, basename, extname } from 'path';
import { homedir } from 'os';
import { createHash } from 'crypto';

interface HookInput {
  tool_name: string;
  tool_input: {
    file_path: string;
    offset?: number;
    limit?: number;
  };
}

const CACHE_DIR = join(homedir(), '.claude', 'cache', 'documents');
const SIZE_THRESHOLD = 200_000; // 200KB — with 1M context, 50KB is trivial (Opus 4.6 upgrade)
const LARGE_FILE_THRESHOLD = 500_000; // 500KB — delegate only truly huge files
const SUMMARY_THRESHOLD = 300_000; // 300KB — summary still useful for large docs

const PROBLEMATIC_EXTENSIONS = ['.pdf', '.docx', '.doc', '.rtf', '.pptx', '.ppt', '.xlsx', '.xls'];

function getFileHash(filepath: string): string {
  try {
    const stat = statSync(filepath);
    const key = `${filepath}:${stat.size}:${stat.mtimeMs}`;
    return createHash('md5').update(key).digest('hex').slice(0, 12);
  } catch {
    return '';
  }
}

interface CacheInfo {
  fullPath: string | null;
  summaryPath: string | null;
  fullSize: number;
  summarySize: number;
}

function findCachedVersions(filepath: string): CacheInfo {
  const result: CacheInfo = {
    fullPath: null,
    summaryPath: null,
    fullSize: 0,
    summarySize: 0
  };

  if (!existsSync(CACHE_DIR)) return result;

  const hash = getFileHash(filepath);
  const stem = basename(filepath, extname(filepath));

  // Check for full version
  const fullName = `${stem}_${hash}.md`;
  const fullPath = join(CACHE_DIR, fullName);
  if (existsSync(fullPath)) {
    result.fullPath = fullPath;
    result.fullSize = statSync(fullPath).size;
  }

  // Check for summary version
  const summaryName = `${stem}_${hash}_summary.md`;
  const summaryPath = join(CACHE_DIR, summaryName);
  if (existsSync(summaryPath)) {
    result.summaryPath = summaryPath;
    result.summarySize = statSync(summaryPath).size;
  }

  return result;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function main() {
  try {
    const stdinData = await Bun.stdin.text();
    if (!stdinData.trim()) {
      process.exit(0);
    }

    const hookData: HookInput = JSON.parse(stdinData);

    if (hookData.tool_name !== 'Read') {
      process.exit(0);
    }

    const filePath = hookData.tool_input?.file_path;
    if (!filePath || !existsSync(filePath)) {
      process.exit(0);
    }

    const ext = extname(filePath).toLowerCase();
    const stat = statSync(filePath);
    const fileSize = stat.size;
    const fileName = basename(filePath);

    // Check for cached versions
    const cache = findCachedVersions(filePath);

    const messages: string[] = [];
    let action = '';

    // CASE 1: Document file with summary available (best option)
    if (PROBLEMATIC_EXTENSIONS.includes(ext) && cache.summaryPath) {
      const savings = Math.round((1 - cache.summarySize / fileSize) * 100);
      messages.push(
        `📄 SUMMARY AVAILABLE (Recommended)`,
        `Original: ${fileName} (${formatSize(fileSize)})`,
        `Summary: ${formatSize(cache.summarySize)} (${savings}% smaller)`,
        ``,
        `→ READ SUMMARY: ${cache.summaryPath}`,
        `→ Full version: ${cache.fullPath}`
      );
      action = 'use_summary';
    }

    // CASE 2: Document file with full cache (no summary)
    else if (PROBLEMATIC_EXTENSIONS.includes(ext) && cache.fullPath) {
      const savings = Math.round((1 - cache.fullSize / fileSize) * 100);

      if (cache.fullSize > SUMMARY_THRESHOLD) {
        messages.push(
          `📄 CACHED VERSION AVAILABLE (Large)`,
          `Original: ${fileName} (${formatSize(fileSize)})`,
          `Cached: ${formatSize(cache.fullSize)} (${savings}% smaller, but still large)`,
          ``,
          `→ GENERATE SUMMARY: python ~/.claude/lib/document-converter.py "${filePath}" --force`,
          `→ Or READ FULL: ${cache.fullPath}`,
          `→ Or DELEGATE: Use Task tool with Explore agent to read in isolated context`
        );
        action = 'generate_summary';
      } else {
        messages.push(
          `📄 CACHED VERSION AVAILABLE`,
          `Original: ${fileName} (${formatSize(fileSize)})`,
          `Cached MD: ${formatSize(cache.fullSize)} (${savings}% smaller)`,
          ``,
          `→ READ CACHED: ${cache.fullPath}`
        );
        action = 'use_cache';
      }
    }

    // CASE 3: Document file without any cache
    else if (PROBLEMATIC_EXTENSIONS.includes(ext)) {
      messages.push(
        `📄 DOCUMENT FILE: ${ext.toUpperCase()} (${formatSize(fileSize)})`,
        ``,
        `⚠️ Reading directly will consume significant context!`,
        ``,
        `→ CONVERT FIRST: python ~/.claude/lib/document-converter.py "${filePath}"`,
        `→ Then read the cached markdown version`,
        ``,
        `Or DELEGATE to subagent (isolated context):`,
        `Task(subagent_type="Explore", prompt="Read and summarize: ${fileName}")`
      );
      action = 'convert_first';
    }

    // CASE 4: Very large file (any type) - recommend delegation
    else if (fileSize > LARGE_FILE_THRESHOLD) {
      messages.push(
        `⚠️ VERY LARGE FILE: ${formatSize(fileSize)}`,
        ``,
        `This will consume major context. Consider:`,
        ``,
        `→ DELEGATE: Use Task tool with Explore agent`,
        `   Task(subagent_type="Explore", prompt="Read and summarize key points from ${fileName}")`,
        ``,
        `→ Or use offset/limit to read specific sections:`,
        `   Read(file_path="${filePath}", offset=1, limit=200)`
      );
      action = 'delegate';
    }

    // CASE 5: Large file - gentle warning
    else if (fileSize > SIZE_THRESHOLD) {
      messages.push(
        `📊 Large file: ${formatSize(fileSize)}`,
        `Consider using offset/limit if you don't need the full content.`
      );
      action = 'proceed_with_caution';
    }

    // Output if we have recommendations
    if (messages.length > 0) {
      const reminder = `<system-reminder>
SMART READ: ${action.toUpperCase().replace('_', ' ')}

${messages.join('\n')}
</system-reminder>`;

      console.log(reminder);
      console.error(`[smart-read] ${fileName}: ${formatSize(fileSize)} → ${action}`);
    }

    process.exit(0);

  } catch (error) {
    console.error('[smart-read] Error (non-blocking):', error);
    const { logHookFailure } = await import('./utils/safe-run.ts');
    logHookFailure('smart-read-interceptor', error);
    process.exit(0);
  }
}

// E3 (Sprint 5) — top-level safety net
process.on('uncaughtException', async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('smart-read-interceptor', error);
  process.exit(0);
});
process.on('unhandledRejection', async (reason) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('smart-read-interceptor', reason);
  process.exit(0);
});

main().catch(async (error) => {
  const { logHookFailure } = await import('./utils/safe-run.ts');
  logHookFailure('smart-read-interceptor', error);
  process.exit(0);
});
