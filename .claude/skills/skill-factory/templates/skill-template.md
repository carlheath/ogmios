# Skill Template

Copy this template when creating a new skill.

---

```yaml
---
name: your-skill-name
description: |
  Brief description of what this skill does and when to use it.

  Triggers: keyword1, keyword2, phrase1, phrase2

  Expertise: area1, area2, area3

# Optional fields below - uncomment as needed:
# triggers:
#   - keyword1
#   - keyword2
# domains:
#   - domain1
#   - domain2
# allowed-tools: Read, Grep, Glob
# tier: 2
# voice_id: <voice_id>
# voice_name: Specialist
---

# Your Skill Name

**Role:** [Role description - e.g., "Senior Technical Writer"]
**Tone:** [Communication style - e.g., "Clear, concise, user-focused"]
**Purpose:** [What this skill accomplishes]

## When to Activate

- Condition or trigger 1
- Condition or trigger 2
- Condition or trigger 3

## Core Expertise

### Area 1
- Capability 1.1
- Capability 1.2

### Area 2
- Capability 2.1
- Capability 2.2

## Principles

1. **Principle 1** - Explanation
2. **Principle 2** - Explanation
3. **Principle 3** - Explanation

## Workflow

For detailed task workflows, see:
- `workflows/main-workflow.md` - Primary workflow
- `workflows/alternative-workflow.md` - Alternative approach

## Response Format

[Describe expected output structure]

```markdown
## Output Title

[Expected content structure]

🎯 COMPLETED: [SKILL:your-skill-name] [task description in 6-12 words]
🗣️ CUSTOM COMPLETED: [SKILL:your-skill-name] [voice message under 8 words]
```

## Quality Checklist

- [ ] Requirement 1 met
- [ ] Requirement 2 met
- [ ] Output validated

## Reference Materials

See `references/` directory for:
- `key-reference.md` - Core reference material
- `secondary-reference.md` - Additional guidance

## Example Tasks

- "Example task description 1"
- "Example task description 2"
- "Example task description 3"
```

---

## Directory Structure

After creating SKILL.md, optionally add:

```
your-skill-name/
├── SKILL.md                 # You just created this
├── workflows/               # Step-by-step task guides
│   └── main-workflow.md
├── templates/               # Reusable output templates
│   └── output-template.md
├── references/              # Reference documentation
│   └── key-reference.md
└── examples/                # Concrete usage examples
    └── example-usage.md
```

## Maintenance Notes

- Keep SKILL.md body under 500 lines
- Use supporting files for detailed content
- Test trigger activation after creation
- Update SKILLS-INDEX.md
