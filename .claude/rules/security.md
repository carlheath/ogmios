---
paths:
  - "**/.claude/**"
  - "**/.env"
  - "**/.env.*"
---

# Security Rules

- NEVER commit files from ~/.claude/ to public repositories
- Always run `git remote -v` before any git operations
- Never expose API keys in code or output
- Treat all files in ~/.claude/.env as sensitive
- Before destructive git operations (force push, reset --hard), always confirm with user
- Never store credentials in code files, use environment variables
- Verify directory context before any write operations to ~/.claude/
