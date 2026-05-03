#!/bin/bash
# weekly-learnings-review.sh — Review and promote learnings
# Usage: ~/.claude/scripts/weekly-learnings-review.sh

set -euo pipefail

DATE=$(date +%Y-%m-%d)
OUTPUT_DIR="$HOME/.cache/ogmios/summaries"

mkdir -p "$OUTPUT_DIR"
chmod 700 "$OUTPUT_DIR"

echo "[$(date)] Starting weekly learnings review..."

claude -p "Read ~/.claude/memory/learnings/auto-extracted.md and ~/.claude/memory/learnings/patterns.md. Identify any new patterns from auto-extracted that should be promoted to patterns.md. Return a JSON array of suggestions with fields: pattern, source_line, confidence (0-1), rationale." \
  --output-format json \
  --max-turns 5 \
  --allowedTools "Read,Glob,Grep" \
  > "${OUTPUT_DIR}/learnings-review-${DATE}.json" 2>/dev/null

if [ $? -eq 0 ]; then
  echo "[$(date)] Review saved to ${OUTPUT_DIR}/learnings-review-${DATE}.json"
else
  echo "[$(date)] ERROR: Learnings review failed" >&2
  exit 1
fi
