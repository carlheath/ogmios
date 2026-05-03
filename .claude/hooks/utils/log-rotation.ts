/**
 * log-rotation.ts — Roterar JSONL-loggar vid storlek-tröskel
 *
 * Förutsätts av observability-transport.ts (events.jsonl), security-events.jsonl
 * (Sektion 6.4) och eventuellt fler JSONL-filer.
 *
 * MEKANIK:
 * - Vid varje rotateIfNeeded-anrop, kontrollera fil-storlek
 * - Om över tröskeln, flytta till `_archived/YYYY-MM/{filename}.{timestamp}.jsonl`
 * - Skapa ny tom fil på ursprungsplats
 *
 * GRACEFUL FAILURE:
 * - Alla fel sväljs tyst. Aldrig blockera hook-execution.
 *
 * EXPORTERAR:
 *   rotateIfNeeded(filePath, thresholdBytes)  — kolla + rotera vid behov
 *   ROTATION_THRESHOLD_DEFAULT                 — 10MB default
 */

import { existsSync, statSync, renameSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, basename, join } from 'path';

export const ROTATION_THRESHOLD_DEFAULT = 10 * 1024 * 1024; // 10MB

/**
 * Roterar fil om den överstiger threshold-bytes.
 * Idempotent — säker att kalla från flera ställen.
 *
 * @param filePath        Absolut sökväg till fil att eventuellt rotera
 * @param thresholdBytes  Storlek över vilken rotation triggas (default 10MB)
 * @returns               true om rotation utfördes, false annars
 */
export function rotateIfNeeded(
  filePath: string,
  thresholdBytes: number = ROTATION_THRESHOLD_DEFAULT
): boolean {
  try {
    if (!existsSync(filePath)) return false;

    const stats = statSync(filePath);
    if (stats.size < thresholdBytes) return false;

    // Bygg arkivsökväg: <dir>/_archived/YYYY-MM/<basename>.<timestamp>.jsonl
    const dir = dirname(filePath);
    const fileBase = basename(filePath);
    const now = new Date();
    const yearMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);

    const archiveDir = join(dir, '_archived', yearMonth);
    mkdirSync(archiveDir, { recursive: true });

    const archivePath = join(archiveDir, `${fileBase}.${timestamp}`);
    renameSync(filePath, archivePath);

    // Skapa ny tom fil på ursprungsplats
    writeFileSync(filePath, '');

    return true;
  } catch {
    // Tyst — rotation får aldrig blockera
    return false;
  }
}

/**
 * Rapporterar fil-storlek i MB. Utility för diagnostik.
 */
export function getFileSizeMB(filePath: string): number {
  try {
    if (!existsSync(filePath)) return 0;
    return statSync(filePath).size / (1024 * 1024);
  } catch {
    return 0;
  }
}

// ─── CLI-mode (för debug + manuell rotation) ───

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: bun log-rotation.ts <filepath> [threshold-bytes]');
    console.log(`Default threshold: ${ROTATION_THRESHOLD_DEFAULT} bytes (10MB)`);
    process.exit(0);
  }

  const filePath = args[0];
  const threshold = args[1] ? parseInt(args[1], 10) : ROTATION_THRESHOLD_DEFAULT;

  const sizeMB = getFileSizeMB(filePath);
  console.log(`File: ${filePath}`);
  console.log(`Current size: ${sizeMB.toFixed(2)} MB`);
  console.log(`Threshold: ${(threshold / 1024 / 1024).toFixed(2)} MB`);

  const rotated = rotateIfNeeded(filePath, threshold);
  console.log(rotated ? '✓ Rotated' : '✗ Not rotated (under threshold or error)');
}
