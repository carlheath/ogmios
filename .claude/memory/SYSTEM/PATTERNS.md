# Validated Operational Patterns

> Promoted from learnings pipeline (2+ confirmed uses).
> This file is loaded as Cold tier — read on demand when relevant.

## Architecture Patterns

- **Progressive disclosure**: Load minimal context first, deeper on demand
- **Hook-based orchestration**: Let hooks handle routine operations, keep AI focus on user tasks
- **Semantic routing**: Match user intent to skills via keyword/phrase triggers

## Enforcement Patterns

- **First-response format**: Enforce identity block and mode declaration on every first response
- **Completion markers**: Every response ends with 🎯 COMPLETED or 🗣️ CUSTOM COMPLETED
- **Three-layer compliance**: Rules files + CLAUDE.md + hook enforcement

## Operational Patterns

- **Skills before search**: Check skill index before researching
- **Delegate heavy gathering**: Use agents for >10 file reads or web searches
- **PRD as system of record**: Algorithm tasks tracked in PRD files with atomic criteria

## Anti-Patterns (Avoid)

- Running 10+ searches in main context (delegate to agent)
- Skipping mode selection on first response
- Writing content without checking skill routing first
- Amending commits without user consent
- Adding features beyond what was asked
