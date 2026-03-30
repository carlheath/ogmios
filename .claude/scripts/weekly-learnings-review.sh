#!/bin/bash
# Weekly learnings review
# Reviews auto-extracted learnings and suggests promotions to PATTERNS.md
# Usage: bash ~/.claude/scripts/weekly-learnings-review.sh

set -euo pipefail

PAI_DIR="${PAI_DIR:-$HOME/.claude}"
LEARNINGS="$PAI_DIR/memory/learnings"
PATTERNS="$PAI_DIR/memory/SYSTEM/PATTERNS.md"

echo "=== Weekly Learnings Review ==="
echo "Date: $(date +%Y-%m-%d)"
echo ""

# Check if learnings files exist
if [ ! -f "$LEARNINGS/auto-extracted.md" ]; then
  echo "No auto-extracted learnings found."
  exit 0
fi

if [ ! -f "$LEARNINGS/learning-usage.json" ]; then
  echo "No usage tracking found."
  exit 0
fi

echo "Learnings file: $LEARNINGS/auto-extracted.md"
echo "Usage tracking: $LEARNINGS/learning-usage.json"
echo "Patterns file: $PATTERNS"
echo ""

# Use Claude Code for review (read-only)
claude --print \
  --allowedTools "Read,Glob,Grep" \
  --max-turns 5 \
  "Review the learnings in $LEARNINGS/auto-extracted.md and usage in $LEARNINGS/learning-usage.json. Compare against existing patterns in $PATTERNS. Output a JSON object with: {\"promote\": [{\"learning\": \"...\", \"reason\": \"...\"}], \"archive\": [{\"learning\": \"...\", \"reason\": \"...\"}], \"keep\": [{\"learning\": \"...\"}]}"
