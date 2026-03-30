# Skills Registry

**Personal AI Infrastructure — 25+ Skills Available**

Last updated: 2026-03

## META (Skill & Document Creation)

| Skill | Triggers |
|-------|----------|
| **skill-factory** | create skill, new skill, skill template |
| **document-factory** | create document, PRD, RFC, ADR, tech spec |

## ENGINEERING (Code & Architecture)

| Skill | Triggers |
|-------|----------|
| **engineering** | build, implement, code, fix, debug, refactor, optimize |
| **architecture** | architecture, system design, ADR, tech stack |
| **security** | security, vulnerability, encryption, OWASP, audit |
| **devops** | deploy, CI/CD, pipeline, docker, kubernetes |
| **design** | design, UI, UX, interface, wireframe, prototype |
| **data-analysis** | analyze data, statistics, visualization, SQL |

## WRITING (Content Creation)

| Skill | Triggers |
|-------|----------|
| **pm-policy** | memo, policy brief, decision document |
| **academic** | academic, thesis, paper, dissertation, literature review |
| **technical-writing** | documentation, README, tutorial, guide, API docs |

## RESEARCH & ANALYSIS

| Skill | Triggers |
|-------|----------|
| **research** | research, investigate, literature review, sources |
| **gioia-analysis** | gioia, interview analysis, transcript analysis |
| **knowledge-management** | PKM, organize, structure, Zettelkasten |
| **situation-analysis** | help me understand, what do I need to know about |
| **geolocation-skill** | geolocate, identify location, where is this |

## THINKING (Structured Reasoning)

| Skill | Purpose | Triggers |
|-------|---------|----------|
| **thinking-firstprinciples** | Fundamental decomposition | first principles, break it down |
| **thinking-council** | 4-perspective deliberation | council, multiple perspectives |
| **thinking-redteam** | Adversarial 8-angle analysis | red team, find weaknesses, stress test |
| **thinking-threatmodel** | 7 time horizons x 5 threat dimensions | threat model, future analysis |
| **thinking-science** | Hypothesis-experiment-iteration | hypothesis, experiment, scientific method |

## UTILITIES (File Operations)

| Skill | Triggers |
|-------|----------|
| **convert-doc** | convert, pdf to markdown, docx to md |
| **pdf** | PDF, merge PDF, extract text |
| **docx** | Word doc, .docx, report |
| **pptx** | slide deck, .pptx, presentation file |
| **xlsx** | spreadsheet, .xlsx, .csv |
| **mermaid** | diagram, flowchart, sequence diagram |

## Agents (Research Workers)

| Agent | Role | Model |
|-------|------|-------|
| **code-engineer** | Code review and quality | sonnet |
| **security-engineer** | Security audit, OWASP | sonnet |
| **test-engineer** | Test automation | sonnet |
| **academic-researcher** | Literature reviews | sonnet |
| **ml-researcher** | ML/AI research | sonnet |
| **ux-researcher** | UX/Design research | sonnet |
| **person-researcher** | Professional background research | sonnet |

**Principle:** Agents GATHER, main context SYNTHESIZES

## Voice System (Optional)

Configure in settings.json:
- Voice ID: `<YOUR_ELEVENLABS_VOICE_ID>`
- Used for session greetings and completion notifications

## Skill Locations

All skills at: `~/.claude/skills/[skill-name]/SKILL.md`

## Maintenance

**Add skill:** Create `skills/[name]/SKILL.md` → Add to this index → Add triggers to semantic-triggers.json

**Remove:** Archive skill directory → Remove from index
