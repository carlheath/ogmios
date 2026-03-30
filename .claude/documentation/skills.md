# Skills System

Skills are specialized AI personas with deep domain knowledge. They activate automatically via semantic routing or manually.

## How Skills Work

1. User sends a prompt
2. `semantic-router.ts` hook matches intent against `semantic-triggers.json`
3. Matched skill is suggested to the AI
4. AI loads the skill's SKILL.md for methodology and context
5. AI responds using the skill's expertise

## Skill Structure

Each skill lives in `~/.claude/skills/<skill-name>/SKILL.md`:

```yaml
---
name: skill-name
description: |
  What this skill does and when to use it.
---

[Methodology, templates, guidelines for the AI to follow]
```

Some skills also have:
- `reference/` — Reference materials
- `workflows/` — Step-by-step workflow templates

## Available Skills

### Engineering & Architecture

| Skill | Purpose | Key Triggers |
|-------|---------|-------------|
| engineering | Code implementation, debugging, optimization | build, implement, fix, debug |
| architecture | System design, ADRs, tech evaluation | architecture, system design |
| security | Security audits, OWASP, threat modeling | security, vulnerability |
| devops | CI/CD, containers, infrastructure | deploy, docker, pipeline |
| design | UX/UI, wireframes, accessibility | design, wireframe, prototype |

### Research & Analysis

| Skill | Purpose | Key Triggers |
|-------|---------|-------------|
| research | Academic methodology, literature review | research, investigate |
| academic | Academic writing, IMRAD, APA/Harvard | thesis, paper, dissertation |
| data-analysis | EDA, statistics, visualization | analyze data, statistics |
| gioia-analysis | Qualitative interview analysis | gioia, transcript analysis |
| situation-analysis | Unknown domain deep-dive | help me understand |
| knowledge-management | PKM, Zettelkasten, atomic notes | organize, knowledge management |

### Thinking Framework

| Skill | Purpose | Key Triggers |
|-------|---------|-------------|
| thinking-firstprinciples | Decompose to fundamentals | first principles, break it down |
| thinking-council | 4-perspective deliberation | council, multiple perspectives |
| thinking-redteam | 8-angle adversarial analysis | red team, find weaknesses |
| thinking-threatmodel | 7 time horizons x 5 threat dimensions | threat model, future analysis |
| thinking-science | Hypothesis-experiment-iterate | hypothesis, experiment |

### Writing & Documents

| Skill | Purpose | Key Triggers |
|-------|---------|-------------|
| technical-writing | README, API docs, tutorials | documentation, readme |
| pm-policy | Policy briefs, decision memos | memo, policy brief |
| document-factory | PRDs, RFCs, ADRs | create document, PRD |

### Utilities

| Skill | Purpose | Key Triggers |
|-------|---------|-------------|
| pdf, docx, pptx, xlsx | File format generation | PDF, Word doc, spreadsheet |
| mermaid | Diagram generation | diagram, flowchart |
| convert-doc | Format conversion | convert, pdf to markdown |
| geolocation-skill | Location identification | geolocate, where is this |
| skill-factory | Create new skills | create skill |

## Creating New Skills

Use the `skill-factory` skill or create manually:

1. Create `~/.claude/skills/<name>/SKILL.md`
2. Add YAML frontmatter with name and description
3. Add trigger entries to `semantic-triggers.json`
4. Update SKILLS-INDEX.md

## Semantic Triggers

`~/.claude/semantic-triggers.json` maps keywords and phrases to skills:

```json
{
  "engineering": {
    "taskType": "coding",
    "phrases": ["implement this", "write code for"],
    "keywords": ["code", "implement", "build", "debug"]
  }
}
```

The `semantic-router.ts` hook reads this file on every prompt.
