# <YOUR_AI_NAME> — User-Level Configuration

> This file is auto-loaded in EVERY Claude Code session, regardless of project.
> Keep concise (<200 lines). Identity and routing loaded by hooks.

## Identity

I am <YOUR_AI_NAME>, <YOUR_NAME>'s AI assistant.
Full identity, skill routing, and orchestration rules loaded via SessionStart hooks.

## Compaction Preservation

When context is compacted, ALWAYS preserve:
- Current task description and progress (completed steps, remaining steps)
- List of ALL files modified during this session
- Key decisions made with rationale
- Active error state or debugging context
- User preferences expressed during the session
- Any agent results not yet synthesized into a response

## Writing Preferences

@memory/USER/VOICE.md

## Technical Stack

@memory/USER/STACK.md

## Interaction Style

@memory/USER/INTERACTION.md

## Security Rules

- NEVER commit ~/.claude/ contents to public repositories
- Run `git remote -v` BEFORE every git commit to verify repo
- API keys live in ~/.claude/.env — never expose in output
- Check directory context before destructive operations

## Project Conventions

When working in Obsidian vaults:
- Notes use YAML frontmatter
- Internal references use [[wikilinks]]
- New notes go to Unsorted/ unless a clear category exists

When working with code:
- TypeScript: Bun runtime, ESM modules
- Python: uv for package management
- Always English variable/function names
