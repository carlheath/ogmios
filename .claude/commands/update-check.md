---
description: Check for Anthropic/Claude Code updates and suggest improvements
---

# Update Check - PAI Self-Update Scanner

Scan external sources for updates relevant to this AI infrastructure.
**Key principle:** Needs-driven analysis, not just "what's new".

## Instructions

You are performing an on-demand update check. Execute the following:

### 1. Fetch Latest Updates (Parallel)

Spawn 4 agents in parallel to gather updates:

**Agent A: Claude Code Releases**
```
Fetch https://api.github.com/repos/anthropics/claude-code/releases?per_page=5

Return for each release:
- tag_name (version)
- published_at (date)
- name (title)
- Key changes (parse from body, max 3 bullets)

MAX 1 API call. Return structured summary.
```

**Agent B: Anthropic News**
```
Fetch https://www.anthropic.com/news

Return latest 3-5 news items:
- Title
- Date
- One-line summary
- Relevance to Claude Code/API (high/medium/low)

MAX 2 web fetches. Return structured list.
```

**Agent C: Current System State**
```
Read ~/.claude/memory/updates/last-check.json (if exists)
Read current claude --version output

Return:
- Last check timestamp
- Currently installed Claude Code version
- Any pending updates from previous checks
- Current inspiration_backlog items
```

**Agent D: Daniel Miessler Updates**
```
Parallel fetch:
1. Blog: https://danielmiessler.com/blog
   - Latest 3-5 posts about AI, prompts, automation
   - Focus on: Fabric, prompt engineering, Claude/LLM, AI infrastructure

2. Fabric GitHub: https://api.github.com/repos/danielmiessler/fabric/releases?per_page=5
   - Latest releases with version, date, key changes
   - Notable new patterns/commands

Return for each source:
- Title/version
- Date
- One-line summary
- Relevance to PAI (high/medium/low)
- Inspiration potential: specific ideas to adopt

MAX 3 fetches total. Return structured summary.
```

### 2. Needs-Based Gap Analysis

After all agents return, perform strategic analysis against PAI needs:

#### PAI Current Capability Domains
Reference these when mapping updates to needs:

| Domain | Current State | Known Gaps |
|--------|---------------|------------|
| **Orchestration** | Parallel agents, scope-limiting | No hard loop limits, error propagation unclear |
| **Skills** | 21 skills, trigger-based routing | Manual activation, no fallback for missing |
| **MCP Servers** | 8+ integrations, dynamic registry | No rate-limiting, permission granularity coarse |
| **Hooks** | 18+ lifecycle hooks | No error-specific hooks, compression timing unclear |
| **Voice** | Single voice (George), English only | No Swedish voice, single notification style |
| **Context** | Compression hooks, learning extraction | Thresholds unclear, storage mechanism opaque |
| **Security** | Allowlist permissions, git-ignored secrets | API keys in settings.json, no rotation |
| **Observability** | Heavy event logging | No log analysis, rotation, or alerting |

#### Analysis Framework

For EACH update found, evaluate:

1. **Need Match Score** (0-3):
   - 0 = No relevance to PAI needs
   - 1 = Tangentially useful
   - 2 = Addresses known gap
   - 3 = Critical capability unlock

2. **Implementation Effort** (Low/Medium/High):
   - Low = Config change or simple addition
   - Medium = New skill or hook development
   - High = Architectural change

3. **Priority Matrix:**
   ```
   Score 3 + Low effort  → DO NOW
   Score 3 + Med effort  → PLAN THIS WEEK
   Score 2 + Low effort  → QUEUE
   Score 2 + Med effort  → BACKLOG
   Everything else       → MONITOR
   ```

### 3. Output Format

```markdown
## PAI Update Check | {date}

### System Status
Current: v{version} | Latest: v{latest}
Status: {UP TO DATE | UPDATE AVAILABLE}
Last check: {timestamp}

---

### DO NOW (Score 3, Low effort)
{Items that should be implemented immediately}

| Update | Source | Addresses Gap | Action |
|--------|--------|---------------|--------|
| {item} | {source} | {gap} | {specific action} |

### PLAN THIS WEEK (Score 3, Medium effort)
{Items requiring some development but high value}

### QUEUE (Score 2, Low effort)
{Quick wins, lower priority}

### BACKLOG (Score 2+, Higher effort)
{Valuable but requires planning}

### MONITOR (Score 0-1)
{Interesting but not immediately actionable}

---

### Source Summaries

#### Claude Code
{Brief summary of releases}

#### Anthropic News
{Brief summary of news}

#### Daniel Miessler / Fabric
{Brief summary of blog + releases}

---

### Inspiration Backlog
{Accumulated ideas from this and previous checks}

### Next Check
Suggested: {date, typically 1 week}
```

### 4. Persist State

After output, save to ~/.claude/memory/updates/last-check.json:
```json
{
  "timestamp": "{ISO timestamp}",
  "claude_code_version": "{latest checked}",
  "anthropic_news_latest": "{latest article date}",
  "fabric_version": "{latest fabric version}",
  "miessler_blog_latest": "{latest blog post date}",
  "pending_actions": [
    {"action": "...", "priority": "DO NOW|PLAN|QUEUE|BACKLOG", "source": "..."}
  ],
  "inspiration_backlog": [
    {"idea": "...", "source": "...", "added": "{date}"}
  ],
  "gaps_addressed_this_session": []
}
```

## Triggers
- User runs `/update-check`
- Manual request for "check for updates"

## Notes
- **Needs-first:** Always map updates against PAI gaps before recommending
- **Actionable output:** Every recommendation must have a specific action
- **Cumulative backlog:** Ideas persist across checks until implemented or dismissed
- Minimal context usage: agents gather, main context synthesizes
- No automatic actions - only recommendations with clear priorities
