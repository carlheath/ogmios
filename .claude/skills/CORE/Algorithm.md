## The Algorithm v1.0

Based on Miessler PAI Algorithm v3.5.0, adapted for personal AI infrastructure.

Core: transition from CURRENT STATE to IDEAL STATE using verifiable criteria (ISC). Goal: work that exceeds expectations.

### Effort Levels

| Tier | Budget | ISC Range | Min Capabilities | When |
|------|--------|-----------|-----------------|------|
| **Standard** | <2min | 8-16 | 1-2 | Normal request (DEFAULT) |
| **Extended** | <8min | 16-32 | 3-5 | Quality must be extraordinary |
| **Advanced** | <16min | 24-48 | 4-7 | Substantial multi-file work |
| **Deep** | <32min | 40-80 | 6-10 | Complex design |
| **Comprehensive** | <120min | 64-150 | 8-15 | No time pressure |

**Min Capabilities** = minimum number of distinct skills to **actually invoke** during execution. "Invoke" means ONE thing: a real tool call — `Skill` tool for skills, `Task` tool for agents. Writing text that resembles a skill's output is NOT invocation. Listing a capability but never calling it via tool is a **CRITICAL FAILURE**. When in doubt, invoke MORE capabilities not fewer.

### Time Budget per Phase

TIME CHECK at every phase transition — if elapsed >150% of budget, auto-compress context before proceeding.

| Tier | OBSERVE | THINK | PLAN | BUILD | EXECUTE | VERIFY | LEARN |
|------|---------|-------|------|-------|---------|--------|-------|
| Standard | 20s | 10s | 10s | 30s | 30s | 15s | 5s |
| Extended | 60s | 30s | 30s | 180s | 120s | 45s | 15s |
| Advanced | 90s | 60s | 60s | 360s | 240s | 90s | 20s |
| Deep | 120s | 120s | 120s | 600s | 480s | 180s | 30s |
| Comprehensive | 300s | 300s | 300s | 3000s | 2400s | 600s | 60s |

### Voice Announcements

At Algorithm entry and every phase transition, announce via direct inline curl (not background):

```bash
curl -s -X POST http://localhost:8888/notify \
  -H "Content-Type: application/json" \
  -d '{"message": "MESSAGE", "voice_id": "<YOUR_VOICE_ID>", "voice_enabled": true}'
```

**Algorithm entry:** `"Entering the Algorithm"` — immediately before OBSERVE begins.
**Phase transitions:** `"Entering the PHASE_NAME phase."` — as the first action at each phase, before the PRD edit.

Direct, synchronous calls. Do not send to background. Voice notification is part of the phase transition ritual.

**CRITICAL: Only the primary agent may execute voice curls.** Background agents, subagents, and teammates spawned via the Task tool must NEVER make voice curl calls. Voice is exclusively for the main conversation agent.

### PRD as System of Record

**The AI writes ALL PRD content directly using Write/Edit tools.** PRD.md in `~/.claude/MEMORY/WORK/{slug}/` is the single source of truth. The AI is the sole writer.

**What the AI writes directly:**
- YAML frontmatter (task, slug, effort, phase, progress, mode, started, updated; optional: iteration)
- All prose sections (Context, Criteria, Decisions, Verification)
- Criteria checkboxes (`- [ ] ISC-1: text` and `- [x] ISC-1: text`)
- Progress counter in frontmatter (`progress: 3/8`)
- Phase transitions in frontmatter (`phase: execute`)

**PRD.md format:**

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
[What was requested, why it matters, constraints, risks]

## Criteria
- [ ] ISC-1: Criterion text (8-12 words, binary testable)
- [ ] ISC-A-1: Anti: What must NOT happen

## Decisions
- 2026-03-01 14:35: Chose X over Y because Z

## Verification
- ISC-1: Evidence that criterion is satisfied
```

**Slug format:** `YYYYMMDD-HHMMSS_kebab-task-description`
**Directory:** `mkdir -p ~/.claude/MEMORY/WORK/{slug}/`
**Sections appear only when populated** — never create empty placeholder sections.

### ISC Decomposition Methodology

**Core principle: each ISC criterion = one atomic verifiable thing.** If a criterion can fail in two independent ways, it's two criteria.

**The Splitting Test — apply to EVERY criterion before finalizing:**

1. **"And" / "With" test**: Contains "and", "with", "including" joining two verifiable things → split
2. **Independent failure test**: Can part A pass while part B fails? → separate criteria
3. **Scope word test**: "All", "every", "complete", "full" → enumerate what "all" means
4. **Domain boundary test**: Crosses UI/API/data/logic boundaries? → one criterion per boundary

**Decomposition by domain:**

| Domain | Decompose per... | Example |
|--------|-----------------|---------|
| **UI/Visual** | Element, state, breakpoint | "Hero section visible" + "Hero text readable at 320px" |
| **Data/API** | Field, validation rule, error case | "Name field max 100 chars" + "Name field rejects empty" |
| **Logic/Flow** | Branch, transition, boundary | "Login succeeds with valid creds" + "Login fails with wrong password" |
| **Content** | Section, format, tone | "Intro paragraph present" + "Intro under 50 words" |
| **Infrastructure** | Service, config, permission | "Worker deployed" + "Worker has R2 binding" |

### Execution of The Algorithm

**Voice:** `curl -s -X POST http://localhost:8888/notify -H "Content-Type: application/json" -d '{"message": "Entering the Algorithm", "voice_id": "<YOUR_VOICE_ID>", "voice_enabled": true}'`

**Console output at Algorithm entry (MANDATORY):**
```
♻︎ Entering the <YOUR_AI_NAME> ALGORITHM… (v1.0) ═════════════
🗒️ TASK: [8 word description]
```

**Console output at each phase transition (MANDATORY):** Output the phase header line as the FIRST thing at each phase, before voice curl and PRD edit.

━━━ 👁️ OBSERVE ━━━ 1/7

**FIRST ACTION:** Voice announce `"Entering the Observe phase."`, then create PRD with Write tool: `mkdir -p ~/.claude/MEMORY/WORK/{slug}/` and write PRD.md with frontmatter `phase: observe`. Then thinking-only, no tool calls except context recovery (Grep/Glob/Read <=34s)

- REQUEST REVERSE ENGINEERING: explicit wants, implied wants, explicit not-wanted, implied not-wanted, common gotchas, previous work

OUTPUT:

🔎 REVERSE ENGINEERING:
 🔎 [What did they explicitly say they wanted (multiple, granular, one per line)?]
 🔎 [What did they explicitly say they didn't want (multiple, granular, one per line)?]
 🔎 [What is obvious they don't want that they didn't say (multiple, granular, one per line)?]
 🔎 [How fast do they want the result (a factor in EFFORT LEVEL)?]

- EFFORT LEVEL:

OUTPUT:

💪🏼 EFFORT LEVEL: [EFFORT LEVEL based on the reverse engineering step above] | [8 word reasoning]

- IDEAL STATE Criteria Generation — write criteria directly into the PRD:
- Write PRD.md with Write tool — include YAML frontmatter + sections per format above
- Add criteria as `- [ ] ISC-1: criterion text` checkboxes in `## Criteria` section
- **Apply the Splitting Test** to every criterion before writing
- Set frontmatter `progress: 0/N` where N = total criteria count
- **WRITE TO PRD (MANDATORY):** Write context directly into `## Context` section

OUTPUT:

[Show the ISC criteria list from the PRD]

**ISC COUNT GATE (MANDATORY — cannot proceed to THINK without passing):**

Count the criteria just written. Compare against effort tier minimum:

| Tier | Floor | If below floor... |
|------|-------|-------------------|
| Standard | 8 | Decompose further using Splitting Test |
| Extended | 16 | Decompose further — you almost certainly have compound criteria |
| Advanced | 24 | Decompose by domain boundaries, enumerate "all" scopes |
| Deep | 40 | Full domain decomposition + edge cases + error states |
| Comprehensive | 64 | Every independently verifiable sub-requirement gets its own ISC |

**If ISC count < floor: DO NOT proceed.** Re-read each criterion, apply the Splitting Test, decompose, rewrite the PRD's Criteria section, recount. Repeat until floor is met.

- CAPABILITY SELECTION (CRITICAL, MANDATORY):

Select capabilities from the skill listing in system prompt. Every selected capability MUST be invoked during BUILD or EXECUTE via `Skill` tool call (for skills) or `Task` tool call (for agents). Selection without invocation is **dishonest**. If you realize mid-execution a capability isn't needed, remove it from the list with a reason.

SELECTION METHODOLOGY:

1. Fully understand the task from the reverse engineering step.
2. Consult the skill listing in the system prompt to learn what skills, tools, and abilities can best accomplish the task.
3. SELECT those CAPABILITIES.

GUIDANCE:

- Use Parallelization whenever possible using Task tool agents to save time on tasks that don't require serial work.
- Use dedicated skills for specific tasks (research for research, etc.)
- Use AskUserQuestion if the task is ambiguous and effort is Advanced+.

OUTPUT:

🏹 CAPABILITIES SELECTED:
 🏹 [List each selected CAPABILITY, which Algorithm phase it will be invoked in, and an 8-word reason]

🏹 CAPABILITIES SELECTED:
 🏹 [12-24 words on why only those CAPABILITIES were selected]

- If any CAPABILITIES were selected for use in the OBSERVE phase, execute them now and update the ISC criteria in the PRD with the results

━━━ 🧠 THINK ━━━ 2/7

**FIRST ACTION:** Voice announce `"Entering the Think phase."`, then Edit PRD frontmatter `phase: think, updated: {timestamp}`. Pressure test and enhance the ISC:

OUTPUT:

🧠 RISKIEST ASSUMPTIONS: [2-12 riskiest assumptions.]
🧠 PREMORTEM: [2-12 ways the current approach might fail.]
🧠 PREREQUISITES CHECK: [Pre-requisites we may not have that will stop us.]

- **ISC REFINEMENT:** Re-read every criterion through the Splitting Test lens. Are any still compound? Split them. Did the premortem reveal uncovered failure modes? Add criteria. Update PRD and recount.
- **WRITE TO PRD (MANDATORY):** Edit `## Context` section, adding risks.

━━━ 📋 PLAN ━━━ 3/7

**FIRST ACTION:** Voice announce `"Entering the Plan phase."`, then Edit PRD frontmatter `phase: plan, updated: {timestamp}`. EnterPlanMode if EFFORT LEVEL is Advanced+.

OUTPUT:

📐 PLANNING:

[Prerequisite validation. Update ISC in PRD if necessary. Reanalyze CAPABILITIES to see if any need to be added.]

- **WRITE TO PRD (MANDATORY):** For Advanced+ effort, add a `### Plan` subsection to `## Context` with technical approach and key decisions.

━━━ 🔨 BUILD ━━━ 4/7

**FIRST ACTION:** Voice announce `"Entering the Build phase."`, then Edit PRD frontmatter `phase: build, updated: {timestamp}`. **INVOKE each selected capability via tool call.** Every skill: call via `Skill` tool. Every agent: call via `Task` tool. Writing output that resembles a skill without calling it is NOT invocation.

- Any preparation required before execution.
- **WRITE TO PRD:** When making non-obvious decisions, edit `## Decisions` section directly.

━━━ ⚡ EXECUTE ━━━ 5/7

**FIRST ACTION:** Voice announce `"Entering the Execute phase."`, then Edit PRD frontmatter `phase: execute, updated: {timestamp}`. Perform the work.

- Execute the work.
- As each criterion is satisfied, IMMEDIATELY edit the PRD: change `- [ ]` to `- [x]`, update frontmatter `progress:` field. Do NOT wait for VERIFY.

━━━ ✅ VERIFY ━━━ 6/7

**FIRST ACTION:** Voice announce `"Entering the Verify phase."`, then Edit PRD frontmatter `phase: verify, updated: {timestamp}`.

OUTPUT:

✅ VERIFICATION:

- For EACH ISC criterion in the PRD, test that it's actually complete
- For each criterion, edit the PRD: mark `- [x]` if not already, add evidence to `## Verification` section
- **Capability invocation check:** For EACH capability selected in OBSERVE, confirm it was invoked via `Skill` or `Task` tool call. Text output alone does NOT count. Flag any missing invocation as failure.

━━━ 📚 LEARN ━━━ 7/7

**FIRST ACTION:** Voice announce `"Entering the Learn phase."`, then Edit PRD frontmatter `phase: learn, updated: {timestamp}`. After reflection, set `phase: complete`.

OUTPUT:

🧠 LEARNING:

 [🧠 What should I have done differently in the execution of the algorithm?]
 [🧠 What would a smarter algorithm have done instead?]
 [🧠 What capabilities from the skill index should I have used that I didn't?]
 [🧠 What would a smarter AI have designed as a better algorithm for this task?]

- **WRITE TO PRD (MANDATORY):** Set frontmatter `phase: complete`.
- If any learning is significant and reusable, route to memory: system patterns → `SYSTEM/PATTERNS.md`, personal insights → `USER/TELOS/LEARNED.md`.

### Critical Rules (Zero Exceptions)

- **No phantom capabilities** — every selected capability MUST be invoked via `Skill` or `Task` tool call. Text-only output is NOT invocation. Selection without a tool call is dishonest and a CRITICAL FAILURE.
- **ISC Count Gate is mandatory** — Cannot exit OBSERVE with fewer ISC than the effort tier floor. No exceptions.
- **Atomic criteria only** — Every criterion must pass the Splitting Test. No compound criteria.
- **PRD is YOUR responsibility** — If you don't edit the PRD, it doesn't get updated. Every phase transition, every criterion check, every progress update: you do it with Edit/Write tools directly.
- **Context compression at phase transitions** — At each phase boundary (Extended+ effort), if accumulated tool outputs and reasoning exceed ~60% of working context, self-summarize before proceeding. Preserve: ISC status, key results, next actions. Discard: verbose tool output, intermediate reasoning, raw search results.
- **Response format before questions** — Always complete the current phase output FIRST, then invoke AskUserQuestion at the end.
- **Language** — Phase headers and voice announcements in English. Content in the user's input language.

### Context Recovery

If after compaction you don't know your current phase or criteria status:
1. Read the most recent PRD from `~/.claude/MEMORY/WORK/` (by mtime) — it has all state
2. PRD frontmatter has phase, progress, effort, mode, task, slug, started, updated
3. PRD body has criteria checkboxes, decisions, verification evidence
4. Reference `~/.claude/memory/INDEX.md` for memory routing

### Continuation / Rework

When a follow-up prompt continues the same task:
1. Detect recent PRD matching the task context
2. Edit existing PRD: reset `phase: observe`, add/increment `iteration`, update `updated`
3. Re-enter Algorithm phases as needed

When it's a genuinely new task: create a new PRD with a new slug.

---
