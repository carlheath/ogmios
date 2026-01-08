# Learning: Scope-Limit Agents

**Date:** 2024-12-01
**Category:** Pattern

## What Happened
Spawned a research agent without clear boundaries. It ran 50+ searches before returning, consuming excessive context and time.

## What Worked
Adding explicit limits:
- "Max 5 searches before returning"
- "Return partial results if not found after 3 attempts"
- Specific output format requirements

## Takeaway
Always scope-limit agents with:
1. MAX OPERATIONS count
2. CONCRETE OUTPUT format
3. EXIT CONDITION for partial results

Agents without boundaries will loop indefinitely.
