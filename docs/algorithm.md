# The Algorithm

The 7-phase execution protocol for non-trivial work.

## Why

For complex tasks, ad-hoc reasoning produces ad-hoc results. The Algorithm is structure: explicit criteria, capability selection, verification.

It's adapted from Daniel Miessler's PAI Algorithm with extensions:

- Hard-floor capability enforcement (thinking-skills can't be skipped at higher tiers)
- Deutsch's hard-to-vary criterion test (criteria must be specific)
- Capability-name audit gate (no phantom skill invocations)
- PRD as the single source of truth across phases

## When does it fire

The `prompt-processor.ts` hook classifies every prompt into a mode:

- **MINIMAL** — greetings, confirmations
- **NATIVE** — single-step tasks under 2 minutes
- **ALGORITHM** — multi-step, strategic, or complex work

Only ALGORITHM mode triggers the 7-phase protocol. NATIVE handles most everyday tasks without overhead.

## Effort tiers

Inside ALGORITHM mode, the assistant picks a tier:

| Tier | Budget | ISCs | Thinking-floor (HARD) |
|------|--------|------|------------------------|
| Standard | <2min | 8-16 | 0-1 |
| Extended | <8min | 16-32 | ≥2 |
| Advanced | <16min | 24-48 | ≥4 |
| Deep | <32min | 40-80 | ≥6 |
| Comprehensive | <120min | 64-150 | ≥8 |

ISC = Ideal-State Criterion. The thinking-floor is the minimum number of thinking-skills (firstprinciples, redteam, council, threatmodel, science, systems-thinking, RCA, etc.) that must be invoked.

## The seven phases

### 1. OBSERVE
- Reverse-engineer the request (explicit + implicit wants)
- Set EFFORT LEVEL
- Generate ISC criteria (must pass the hard-to-vary test)
- Pass the ISC count gate (minimum per tier)
- Select capabilities (thinking + skills + agents)

### 2. THINK
- Riskiest assumptions
- Premortem (what would make this fail?)
- Prerequisites check
- Expected-vs-desired (what would default-AI-output look like? What's the hard-to-vary alternative?)
- ISC refinement

### 3. PLAN
- Prerequisite validation
- Plan the technical approach (Advanced+ tier)

### 4. BUILD
- Invoke each selected capability via real tool calls
- Document non-obvious decisions

### 5. EXECUTE
- Perform the work
- Mark ISCs complete as they're satisfied (don't wait)

### 6. VERIFY
- Test each ISC actually complete
- Run capability audit (Listed but not invoked? PHANTOM)
- Hard-floor enforcement: thinking-floor met?
- Atomization pass for >800 word text artefacts

### 7. LEARN
- What should I have done differently?
- What would a smarter algorithm have done?
- What capabilities did I miss?
- Write a JSONL reflection record

## The PRD

Every Algorithm session writes a PRD (Product Requirements Document) to `~/.claude/memory/WORK/{slug}/PRD.md`:

```yaml
---
task: "8 word task description"
slug: YYYYMMDD-HHMMSS_kebab-task
effort: standard
phase: observe
progress: 0/8
mode: interactive
started: 2026-05-03T14:30:00Z
updated: 2026-05-03T14:30:00Z
---

## Context
[What was requested, why it matters]

## Criteria
- [ ] ISC-1: Specific testable criterion
- [ ] ISC-2: ...

## Decisions
- 2026-05-03 14:35: Chose X over Y because Z

## Verification
- ISC-1: Evidence of completion
```

The PRD is your friend when context gets compacted — read the most recent one to recover state.

## Hard-to-vary test

Before adding an ISC: can it be reformulated without losing the point?

- Variable: "The article is well-written"
- Hard-to-vary: "The article is ≤2 pages, has narrative structure (opening-build-landing), no em-dashes, references at least 3 named sources with title and institution"

If it varies, sharpen it.

## Capability audit

At VERIFY phase, the `CapabilityAudit.hook.ts` reads `~/.claude/state/events.jsonl` for `capability.invoked` events in the current session. Compare against the CAPABILITIES SELECTED list:

- Listed and invoked → ✓ verified
- Listed but not invoked → ✗ phantom (verification failure)
- Invoked but not listed → non-blocking observation

If thinking-floor not met at Extended+: CRITICAL FAILURE. The phase blocks.

## Voice (optional)

If `voiceEnabled: true` and `DA_VOICE_ID` set, the assistant announces phase transitions via curl to the voice server.

## Continuation

When a follow-up prompt continues the same task: edit the existing PRD, reset `phase: observe`, increment `iteration`, re-enter phases as needed.

## Reading more

- `~/.claude/system/Algorithm.md` — full protocol
- `~/.claude/system/Capabilities.md` — closed thinking-capability list
- `~/.claude/memory/SYSTEM/PATTERNS.md` — workflow patterns extracted from sessions
