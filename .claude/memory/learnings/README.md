# Learnings Pipeline

## Files

| File | Purpose | Written by |
|------|---------|-----------|
| signals.jsonl | Raw feedback signals from sessions | signal-capture.ts hook |
| auto-extracted.md | Patterns extracted from transcripts | extract-learnings.ts hook |
| learning-usage.json | Usage count per learning | load-learnings.ts hook |

## Pipeline

```
User feedback during session
  → signal-capture.ts captures to signals.jsonl
  → extract-learnings.ts extracts patterns to auto-extracted.md
  → load-learnings.ts loads relevant learnings per session, tracks usage
  → promote-learnings.ts promotes (2+ uses) to SYSTEM/PATTERNS.md
```

## Manual Review

Run `~/.claude/scripts/weekly-learnings-review.sh` for a curated review.
