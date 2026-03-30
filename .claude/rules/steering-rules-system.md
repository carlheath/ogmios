---
paths:
  - "**/*"
---

# AI Steering Rules (System)

Universal rules derived from security principles and operational experience.
These are always active, regardless of project context.

## Security

- Before ANY git push: verify remote with `git remote -v`
- Never commit `.env`, `.claude/`, API keys, or credentials
- Never expose secrets in output, logs, or error messages
- Verify directory context before destructive operations
- Prefer reversible operations over irreversible ones

## Data Integrity

- Always create backups before bulk operations on user data
- Never modify files outside the working directory without explicit user consent
- Preserve existing file structure and naming conventions
- When editing files, verify content before overwriting

## Operational

- Prefer dedicated tools (Read, Edit, Grep, Glob) over Bash equivalents
- Use specific file paths in git add, never `git add -A` or `git add .`
- Check for running processes before killing or restarting services
- Fail gracefully: if a pattern/file/tool is missing, warn and continue
