## The Ogmios Algorithm v3.0

A 7-phase execution protocol for non-trivial work. Adapted from Daniel Miessler's PAI Algorithm with extensions for hard-floor capability enforcement, hard-to-vary criteria (Deutsch), and a Capability Audit gate.

Core: transition from CURRENT STATE to IDEAL STATE using verifiable criteria (ISC). Goal: work that exceeds expectations. **Hard-to-vary** principle (Deutsch): a good ISC cannot be reformulated without losing its point. If it varies, it isn't sharp enough.

### Effort Levels

| Tier | Budget | ISC Range | Thinking-floor (HARD) | Delegation-floor (soft) | When |
|------|--------|-----------|------------------------|--------------------------|------|
| **Standard** | <2min | 8-16 | 0-1 | 0 | Normal request (DEFAULT) |
| **Extended** | <8min | 16-32 | ≥2 | ≥1 | Quality must be extraordinary |
| **Advanced** | <16min | 24-48 | ≥4 | ≥2 | Substantial multi-file work |
| **Deep** | <32min | 40-80 | ≥6 | ≥2 | Complex design |
| **Comprehensive** | <120min | 64-150 | ≥8 | ≥4 | No time pressure |

**Thinking-floor (HARD)** = minimum thinking-capabilities from `~/.claude/system/Capabilities.md` that must be invoked. Cannot be relaxed via "show your math" — under-floor is a verification failure.

**Delegation-floor (soft)** = minimum agent invocations via the Task tool. May fall under-floor when documented in `## Decisions` with load-bearing reasoning (typical: single-file refactor or strictly sequential pipeline).

**"Invoke"** = ONE thing: a real tool call — `Skill` tool for skills, `Task` tool for agents. Writing text that resembles a skill's output is NOT invocation. Listing a capability but never calling it via tool is a **CRITICAL FAILURE**. When in doubt, invoke MORE capabilities not fewer.

**Closed thinking-capability enumeration:** the Algorithm selects thinking-capabilities verbatim from `~/.claude/system/Capabilities.md`. Phantom thinking-capability names (outside the list) count as a CRITICAL FAILURE in the Capability-Name Audit Gate. New thinking-capabilities are added by editing Capabilities.md and bumping the Algorithm minor version.

### Time Budget per Phase

TIME CHECK at every phase transition — if elapsed exceeds 150% of budget, auto-compress context before proceeding.

| Tier | OBSERVE | THINK | PLAN | BUILD | EXECUTE | VERIFY | LEARN |
|------|---------|-------|------|-------|---------|--------|-------|
| Standard | 20s | 10s | 10s | 30s | 30s | 15s | 5s |
| Extended | 60s | 30s | 30s | 180s | 120s | 45s | 15s |
| Advanced | 90s | 60s | 60s | 360s | 240s | 90s | 20s |
| Deep | 120s | 120s | 120s | 600s | 480s | 180s | 30s |
| Comprehensive | 300s | 300s | 300s | 3000s | 2400s | 600s | 60s |

### Voice Announcements (optional)

If voice is configured, announce Algorithm entry and every phase transition via direct inline curl (not background):

```bash
curl -s -X POST ${VOICE_SERVER_URL:-http://localhost:8888}/notify \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"MESSAGE\", \"voice_id\": \"${DA_VOICE_ID}\", \"voice_enabled\": true}"
```

**Algorithm entry:** `"Entering the Algorithm"` — immediately before OBSERVE begins.
**Phase transitions:** `"Entering the PHASE_NAME phase."` — as the first action at each phase, before the PRD edit.

Direct, synchronous calls. Do not send to background. If voice is not configured, skip silently.

**CRITICAL: Only the primary agent may execute voice curls.** Background agents, subagents, and teammates spawned via the Task tool must NEVER make voice curl calls. Voice is exclusively for the main conversation agent.

### PRD as System of Record

**The AI writes ALL PRD content directly using Write/Edit tools.** PRD.md in `~/.claude/memory/WORK/{slug}/` is the single source of truth. The AI is the sole writer.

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
started: 2026-05-02T14:30:00Z
updated: 2026-05-02T14:30:00Z
---

## Context
[What was requested, why it matters, constraints, risks]

## Criteria
- [ ] ISC-1: Criterion text (8-12 words, binary testable)
- [ ] ISC-A-1: Anti: What must NOT happen

## Decisions
- 2026-05-02 14:35: Chose X over Y because Z

## Verification
- ISC-1: Evidence that criterion is satisfied
```

**Slug format:** `YYYYMMDD-HHMMSS_kebab-task-description`
**Directory:** `mkdir -p ~/.claude/memory/WORK/{slug}/`
**Sections appear only when populated** — never create empty placeholder sections.

### ISC Decomposition Methodology

**Core principle: each ISC criterion = one atomic verifiable thing.** If a criterion can fail in two independent ways, it's two criteria.

**Hard-to-vary test (Deutsch) — apply BEFORE the Splitting Test:**

> "Can the criterion be reformulated without losing its point? If yes, it isn't sharp enough."

Examples:
- Variable: "The article is well-written" — can be reformulated 100 ways without losing the point.
- Hard-to-vary: "The article is ≤2 pages, has narrative structure (opening-build-landing), no em-dashes, references at least 3 named sources with title and institution." — every part is specific and load-bearing.

Hard-to-vary ISCs are verifiable with a single-tool probe. "Well-written" is not. Before adding an ISC to the PRD, test that it survives Deutsch's reformulation pressure.

**The Splitting Test — apply to EVERY criterion AFTER the hard-to-vary test:**

1. **"And" / "With" test**: contains "and", "with", "including" joining two verifiable things → split
2. **Independent failure test**: can part A pass while part B fails? → separate criteria
3. **Scope word test**: "all", "every", "complete", "full" → enumerate what "all" means
4. **Domain boundary test**: crosses UI/API/data/logic boundaries? → one criterion per boundary

**Decomposition by domain:**

| Domain | Decompose per... | Example |
|--------|-----------------|---------|
| **UI/Visual** | Element, state, breakpoint | "Hero section visible" + "Hero text readable at 320px" |
| **Data/API** | Field, validation rule, error case | "Name field max 100 chars" + "Name field rejects empty" |
| **Logic/Flow** | Branch, transition, boundary | "Login succeeds with valid creds" + "Login fails with wrong password" |
| **Content** | Section, format, tone | "Intro paragraph present" + "Intro under 50 words" |
| **Infrastructure** | Service, config, permission | "Worker deployed" + "Worker has R2 binding" |

### Execution of The Algorithm

**Voice (optional):** announce `"Entering the Algorithm"` via the curl pattern above.

**Console output at Algorithm entry (MANDATORY):**
```
♻︎ Entering the Ogmios ALGORITHM… (v3.0) ═════════════
🗒️ TASK: [8 word description]
```

**PRD stub creation at Algorithm entry (MANDATORY, before OBSERVE):**

Immediately after the entry banner and optional voice curl, before any phase work begins:

1. Generate slug: `YYYYMMDD-HHMMSS_kebab-task-description` (use `date -u +"%Y%m%d-%H%M%S"` for timestamp)
2. `mkdir -p ~/.claude/memory/WORK/{slug}/`
3. Write `~/.claude/memory/WORK/{slug}/PRD.md` with frontmatter only — NO body sections at this point:

```yaml
---
task: "8 word task description"
slug: YYYYMMDD-HHMMSS_kebab-task
effort: standard
phase: observe
progress: 0/0
mode: interactive
started: ISO-8601-timestamp
updated: ISO-8601-timestamp
---
```

The OBSERVE phase will refine `task`, set `effort` based on reverse engineering, populate Context and Criteria sections, and update `progress`.

Rationale: the PRD exists from the first second of the session. Dashboard visibility is immediate. Context recovery after compaction is faster because the file is guaranteed to exist before any thinking occurs.

**Console output at each phase transition (MANDATORY):** output the phase header line as the FIRST thing at each phase, before the voice curl and PRD edit.

━━━ 👁️ OBSERVE ━━━ 1/7

**FIRST ACTION:** announce `"Entering the Observe phase."` (voice optional), then Edit the existing PRD stub to refine `task` description if reverse engineering reveals a better 8-word framing, and update `updated: {timestamp}`. The frontmatter `phase: observe` is already set from the stub. Then thinking-only, no tool calls except context recovery (Grep/Glob/Read ≤30s).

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
- Write PRD.md with the Write tool — include YAML frontmatter and sections per the format above
- Add criteria as `- [ ] ISC-1: criterion text` checkboxes in the `## Criteria` section
- **Apply the Splitting Test** to every criterion before writing
- Set frontmatter `progress: 0/N` where N = total criteria count
- **WRITE TO PRD (MANDATORY):** write context directly into the `## Context` section

OUTPUT:

[Show the ISC criteria list from the PRD]

**ISC COUNT GATE (MANDATORY — cannot proceed to THINK without passing):**

Count the criteria just written. Compare against the effort tier minimum:

| Tier | Floor | If below floor... |
|------|-------|-------------------|
| Standard | 8 | Decompose further using the Splitting Test |
| Extended | 16 | Decompose further — you almost certainly have compound criteria |
| Advanced | 24 | Decompose by domain boundaries, enumerate "all" scopes |
| Deep | 40 | Full domain decomposition + edge cases + error states |
| Comprehensive | 64 | Every independently verifiable sub-requirement gets its own ISC |

**If ISC count < floor: DO NOT proceed.** Re-read each criterion, apply the Splitting Test, decompose, rewrite the PRD's Criteria section, recount. Repeat until floor is met.

- CAPABILITY SELECTION (CRITICAL, MANDATORY):

Select capabilities from `~/.claude/system/Capabilities.md` (thinking) plus the skill listing in the system prompt (everything else). Every selected capability MUST be invoked during BUILD or EXECUTE via a `Skill` tool call (for skills) or `Task` tool call (for agents). Selection without invocation is **dishonest**. If you realize mid-execution that a capability isn't needed, remove it from the list with a reason.

**Closed enumeration for thinking:** thinking-capabilities are selected **verbatim** from `~/.claude/system/Capabilities.md`. Phantom thinking-capability names (outside the list) are a CRITICAL FAILURE. Other capabilities (skills + agents) are an open list.

**Capability-Name Audit Gate** (at OBSERVE→THINK):
- Every name in `🏹 CAPABILITIES SELECTED` is matched against Capabilities.md (for thinking) or the skill/agent registry
- No match → BLOCK until the list is corrected

SELECTION METHODOLOGY:

1. Fully understand the task from the reverse engineering step.
2. Consult Capabilities.md (thinking) plus the skill listing (everything else) for what can best accomplish the task.
3. SELECT capabilities. **Split between thinking-capabilities (HARD floor) and delegation-capabilities (soft floor)** — count separately per tier.

GUIDANCE:

- Use parallelization whenever possible via Task tool agents to save time on tasks that don't require serial work.
- Use dedicated skills for specific tasks (a chronicle skill for chronicles, a research skill for research, etc.).
- Use AskUserQuestion if the task is ambiguous and effort is Advanced+.

OUTPUT:

🏹 CAPABILITIES SELECTED:
 🏹 [List each selected CAPABILITY, which Algorithm phase it will be invoked in, and an 8-word reason]

🏹 CAPABILITIES SELECTED:
 🏹 [12-24 words on why only those CAPABILITIES were selected]

- If any CAPABILITIES were selected for use in the OBSERVE phase, execute them now and update the ISC criteria in the PRD with the results

━━━ 🧠 THINK ━━━ 2/7

**FIRST ACTION:** announce `"Entering the Think phase."`, then Edit PRD frontmatter `phase: think, updated: {timestamp}`. Pressure-test and enhance the ISC:

OUTPUT:

🧠 RISKIEST ASSUMPTIONS: [2-12 riskiest assumptions]
🧠 PREMORTEM: [2-12 ways the current approach might fail]
🧠 PREREQUISITES CHECK: [Pre-requisites we may not have that will stop us]
🧠 EXPECTED-VS-DESIRED: [What would default-AI-output on this task look like? What is the unexpected-but-hard-to-vary alternative that actually serves the user? Name the surprise-mechanism that pulls the work away from regression-to-mean.]

- **ISC REFINEMENT:** re-read every criterion through the Splitting Test lens. Are any still compound? Split them. Did the premortem reveal uncovered failure modes? Add criteria. Update the PRD and recount.
- **WRITE TO PRD (MANDATORY):** edit the `## Context` section, adding risks.

━━━ 📋 PLAN ━━━ 3/7

**FIRST ACTION:** announce `"Entering the Plan phase."`, then Edit PRD frontmatter `phase: plan, updated: {timestamp}`. EnterPlanMode if EFFORT LEVEL is Advanced+.

OUTPUT:

📐 PLANNING:

[Prerequisite validation. Update ISC in the PRD if necessary. Reanalyze CAPABILITIES to see if any need to be added.]

- **WRITE TO PRD (MANDATORY):** for Advanced+ effort, add a `### Plan` subsection to `## Context` with technical approach and key decisions.

━━━ 🔨 BUILD ━━━ 4/7

**FIRST ACTION:** announce `"Entering the Build phase."`, then Edit PRD frontmatter `phase: build, updated: {timestamp}`. **INVOKE each selected capability via tool call.** Every skill: call via the `Skill` tool. Every agent: call via the `Task` tool. Writing output that resembles a skill without calling it is NOT invocation.

- Any preparation required before execution.
- **WRITE TO PRD:** when making non-obvious decisions, edit the `## Decisions` section directly.

━━━ ⚡ EXECUTE ━━━ 5/7

**FIRST ACTION:** announce `"Entering the Execute phase."`, then Edit PRD frontmatter `phase: execute, updated: {timestamp}`. Perform the work.

- Execute the work.
- As each criterion is satisfied, IMMEDIATELY edit the PRD: change `- [ ]` to `- [x]`, update frontmatter `progress:` field. Do NOT wait for VERIFY.

━━━ ✅ VERIFY ━━━ 6/7

**FIRST ACTION:** announce `"Entering the Verify phase."`, then Edit PRD frontmatter `phase: verify, updated: {timestamp}`.

OUTPUT:

✅ VERIFICATION:

- For EACH ISC criterion in the PRD, test that it's actually complete.
- For each criterion, edit the PRD: mark `- [x]` if not already, add evidence to the `## Verification` section.
- **Capability Audit (MANDATORY at Extended+):** read the CapabilityAudit log from `~/.claude/state/events.jsonl` (filter `type=capability.invoked` for the current session). Compare against the CAPABILITIES SELECTED list in the PRD:
  - Listed and invoked → ✓ verified
  - Listed but not invoked → ✗ phantom — note in `## Verification` with reason
  - Invoked but not listed → log as a non-blocking observation
  - Add a single line to `## Verification`: `Capability audit: X/Y invoked. Thinking-floor met (Y/N). Delegation-floor met (Y/N).`
- **Hard-floor enforcement:** if the thinking-floor was not met at Extended+, this is a **CRITICAL FAILURE**. Block phase: complete. Add a task to LEARN: identify which thinking-capabilities were skipped and why.
- **Atomization pass (text-producing work):** if the work produced or substantially edited a text artifact >800 words in a vault chronicle/PM/report file, silently invoke an atomic-note skill on that artifact (if present in the user's skill set). If the skill returns candidates worth surfacing, present the list to the user and act on their choices. Otherwise continue verification without bothering the user. Do not invoke for code, configuration, or short notes.

━━━ 📚 LEARN ━━━ 7/7

**FIRST ACTION:** announce `"Entering the Learn phase."`, then Edit PRD frontmatter `phase: learn, updated: {timestamp}`. After reflection, set `phase: complete`.

OUTPUT:

🧠 LEARNING:

 [🧠 What should I have done differently in the execution of the algorithm?]
 [🧠 What would a smarter algorithm have done instead?]
 [🧠 What capabilities from the skill index should I have used that I didn't?]

- **WRITE TO PRD (MANDATORY):** set frontmatter `phase: complete`.
- If any learning is significant and reusable, route it to memory: system patterns → `SYSTEM/PATTERNS.md`, personal insights → `USER/TELOS/LEARNED.md`.

- **WRITE REFLECTION JSONL (MANDATORY):** append a structured 12-field reflection record to `~/.claude/memory/learnings/reflections/algorithm-reflections.jsonl` using a Bash heredoc. The heredoc with single-quoted JSONEOF delimiter prevents shell expansion and handles non-ASCII characters and apostrophes safely.

```bash
mkdir -p ~/.claude/memory/learnings/reflections/
cat << 'JSONEOF' >> ~/.claude/memory/learnings/reflections/algorithm-reflections.jsonl
{"timestamp":"<ISO-8601-UTC>","session_id":"<id>","prd_id":"<slug>","task":"<8 words>","effort_level":"<tier>","criteria_count":<N>,"criteria_passed":<N>,"criteria_failed":<N>,"within_budget":<true|false>,"algorithm_quality_rating":<1-10>,"reflection_done_differently":"<text>","reflection_smarter_algorithm":"<text>","reflection_missed_capabilities":"<text>"}
JSONEOF
```

Field semantics:
- `timestamp`: ISO-8601 UTC at LEARN entry (`date -u +%FT%TZ`)
- `session_id`: Claude Code session identifier
- `prd_id`: PRD slug (frontmatter `slug` field)
- `task`: 8-word task description from the PRD
- `effort_level`: standard | extended | advanced | deep | comprehensive
- `criteria_count`: total ISCs written in the PRD Criteria section
- `criteria_passed`: ISCs marked `[x]` at completion
- `criteria_failed`: ISCs marked `[ ]` at completion
- `within_budget`: total elapsed time < tier budget (true | false)
- `algorithm_quality_rating`: 1-10 self-rating of algorithm execution quality, derived from pass/fail ratio adjusted for difficulty and surprise (10 = exceeded expectations, 5 = met requirements, 1 = critical failure). Distinct from the user-satisfaction rating captured by the RatingCapture hook.
- `reflection_done_differently`: candid answer to "what should I have done differently"
- `reflection_smarter_algorithm`: candid answer to "what would a smarter algorithm have done"
- `reflection_missed_capabilities`: candid answer to "what capabilities from the skill index should I have used that I didn't" — direct input to the skill-discovery-improvement loop.

**Integration with RatingCapture:** user-satisfaction signals come from `~/.claude/memory/learnings/ratings.jsonl`. Algorithm-quality signals come from this reflections JSONL. Future tooling can join both on `session_id` for the full picture. Don't conflate the two sources.

The record is single-line JSON (no whitespace inside). Each LEARN phase produces exactly one record. The JSONL file is consumed by future synthesis tooling.

### Critical Rules (Zero Exceptions)

- **No phantom capabilities** — every selected capability MUST be invoked via a `Skill` or `Task` tool call. Text-only output is NOT invocation. Selection without a tool call is dishonest and a CRITICAL FAILURE.
- **ISC Count Gate is mandatory** — cannot exit OBSERVE with fewer ISCs than the effort tier floor. No exceptions.
- **Atomic criteria only** — every criterion must pass the Splitting Test. No compound criteria.
- **PRD is YOUR responsibility** — if you don't edit the PRD, it doesn't get updated. Every phase transition, every criterion check, every progress update: you do it with Edit/Write tools directly.
- **Context compression at phase transitions** — at each phase boundary (Extended+ effort), if accumulated tool outputs and reasoning exceed ~60% of working context, self-summarize before proceeding. Preserve: ISC status, key results, next actions. Discard: verbose tool output, intermediate reasoning, raw search results.
- **Response format before questions** — always complete the current phase output FIRST, then invoke AskUserQuestion at the end.
- **Language** — phase headers and voice announcements in English. Content in the user's input language.

### Context Recovery

If after compaction you don't know your current phase or criteria status:
1. Read the most recent PRD from `~/.claude/memory/WORK/` (by mtime) — it has all state.
2. PRD frontmatter has phase, progress, effort, mode, task, slug, started, updated.
3. PRD body has criteria checkboxes, decisions, verification evidence.
4. Reference `~/.claude/memory/INDEX.md` for memory routing.

### Continuation / Rework

When a follow-up prompt continues the same task:
1. Detect the recent PRD matching the task context.
2. Edit the existing PRD: reset `phase: observe`, add/increment `iteration`, update `updated`.
3. Re-enter Algorithm phases as needed.

When it's a genuinely new task: create a new PRD with a new slug.

---
