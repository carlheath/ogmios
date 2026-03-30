# The Algorithm — 7-Phase Execution Protocol

The Algorithm is a structured approach for complex, multi-step tasks. It creates a PRD (Project Requirements Document) that tracks progress through atomic, testable criteria.

## When It Activates

The Algorithm activates in **ALGORITHM mode** — triggered when a task is multi-step, requires research, involves content creation, debugging, architecture, or refactoring.

## The 7 Phases

### 1. OBSERVE

- Reverse-engineer the request (explicit wants, implied wants, explicit/implied not-wanted)
- Determine effort level (Standard through Comprehensive)
- Generate ISC (Ideal State Criteria) — atomic, binary-testable checkpoints
- Select capabilities (skills and agents to invoke)
- Create PRD file in `~/.claude/memory/WORK/`

### 2. THINK

- Pressure-test assumptions
- Run premortem (how might this fail?)
- Check prerequisites
- Refine ISC criteria

### 3. PLAN

- Validate prerequisites
- Technical approach
- For Advanced+ effort: enter plan mode for user approval

### 4. BUILD

- Invoke selected capabilities via Skill/Task tools
- Prepare resources before execution
- Document non-obvious decisions in PRD

### 5. EXECUTE

- Perform the actual work
- Check off ISC criteria as they're satisfied
- Update PRD progress in real-time

### 6. VERIFY

- Test each ISC criterion independently
- Verify all selected capabilities were actually invoked
- Add evidence to PRD verification section

### 7. LEARN

- Reflect on what could be done differently
- Route significant learnings to memory system
- Mark PRD as complete

## Effort Tiers

| Tier | Budget | Min ISC | When |
|------|--------|---------|------|
| Standard | <2min | 8 | Normal requests |
| Extended | <8min | 16 | Quality must be extraordinary |
| Advanced | <16min | 24 | Multi-file work |
| Deep | <32min | 40 | Complex design |
| Comprehensive | <120min | 64 | No time pressure |

## PRD Format

```yaml
---
task: "8 word task description"
slug: YYYYMMDD-HHMMSS_kebab-task
effort: standard
phase: observe
progress: 0/8
mode: interactive
started: 2026-03-01T14:30:00Z
updated: 2026-03-01T14:30:00Z
---

## Context
[What was requested, why it matters]

## Criteria
- [ ] ISC-1: Criterion text (binary testable)
- [ ] ISC-A-1: Anti-criterion (what must NOT happen)

## Decisions
- 2026-03-01 14:35: Chose X over Y because Z

## Verification
- ISC-1: Evidence that criterion is satisfied
```

## ISC Splitting Test

Every criterion must pass these tests before being finalized:

1. **"And" test**: Contains "and" joining two verifiable things? → Split
2. **Independent failure test**: Can part A pass while part B fails? → Separate
3. **Scope word test**: "All", "every", "complete"? → Enumerate what "all" means
4. **Domain boundary test**: Crosses UI/API/data/logic? → One per boundary

## Key Rules

- Every selected capability MUST be invoked via tool call (not just mentioned)
- ISC count must meet the effort tier minimum before leaving OBSERVE
- PRD is updated directly by the AI at every phase transition
- Voice announcements at each phase (if voice enabled)
