---
description: Refactor code with best practices - analyze, plan, execute
---

# Refactor Command

Systematic code refactoring with quality gates.

## Process

### 1. Analysis
- Read the target code
- Identify code smells and issues
- Understand dependencies

### 2. Plan
Use TodoWrite to create refactoring tasks:
- Break into small, testable steps
- Identify risk areas
- Plan rollback strategy

### 3. Execute
For each step:
- Make minimal changes
- Preserve behavior (no feature changes)
- Keep tests passing

### 4. Verify
- Run tests if available
- Check for type errors
- Ensure no regressions

## Refactoring Patterns

- Extract function/method
- Rename for clarity
- Remove dead code
- Simplify conditionals
- Reduce nesting
- Split large files

## Anti-patterns to Fix

- God objects/functions
- Deep nesting (> 3 levels)
- Magic numbers/strings
- Duplicated code
- Long parameter lists

## Input

Target: $ARGUMENTS

## Output

Refactor the code. Show before/after for significant changes.
