# Security Policy

## What "security" means here

Ogmios is a personal-AI configuration that runs locally. The security surface is:

1. **Local data.** Your `~/.claude/` directory holds memory, skills, hooks. It must not leak.
2. **API keys.** Cross-vendor agents (Gemini, GPT-5, ElevenLabs) require keys in `~/.claude/.env`.
3. **Hook execution.** Hooks run on every tool call. A malicious hook is a problem.
4. **Cross-vendor data flow.** When you invoke `gemini-researcher` or `forge-coder`, content goes to Google or OpenAI.

## Built-in protections

- `.gitignore` excludes `.env`, `memory/USER/`, project state, sessions, transcripts, telemetry.
- `security-validator.ts` hook blocks dangerous Bash patterns (rm -rf /, fork bombs, disk operations).
- `prompt-guard.hook.ts` and `content-scanner.hook.ts` flag obvious prompt-injection patterns in scraped content.
- `depersonalize-check.sh` (with `depersonalize-config.sh` you customise) verifies no personal data before publishing your fork.

## Best practices

- Never commit `~/.claude/` to a public repo. Even your fork.
- Use the depersonalisation script before pushing your fork.
- Keep API keys in `.env`, never in code or skills.
- Review hooks before installing third-party Ogmios extensions.
- For sensitive material: disable cross-vendor agents in `agents/AGENTS.md` and rely on the local Claude context only.

## Reporting vulnerabilities

Found a security issue? Open a GitHub issue with the `[security]` prefix, OR email the repository owner directly.

**Please include:**
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix if you have one

## Supported versions

Latest release only. Older versions are not patched.

## Disclosure

I'll acknowledge security reports within 7 days. Resolution timeline depends on severity.
