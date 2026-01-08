# Architecture Decision Record (ADR) Template

---

```markdown
# ADR-[NUMBER]: [Short Title]

**Status:** [Proposed | Accepted | Deprecated | Superseded by ADR-XXX]
**Date:** [YYYY-MM-DD]
**Deciders:** [List of people involved in the decision]
**Technical Story:** [Link to ticket/issue, if applicable]

---

## Context

[Describe the context and problem statement. What is the issue that we're seeing that is motivating this decision or change? This should be objective, describing the situation without judgment.]

### Technical Context
[Specific technical details relevant to the decision]

### Business Context
[Business drivers, constraints, or requirements]

---

## Decision

[State the decision that was made. Use active voice: "We will..." not "It was decided..."]

**We will [decision].**

### Implementation Details
[Specific details about how this will be implemented]

---

## Rationale

[Explain why this decision was made. Include the considerations that led to this conclusion.]

### Driving Factors
1. [Factor 1]
2. [Factor 2]
3. [Factor 3]

### Trade-offs Considered
[What trade-offs does this decision involve?]

---

## Alternatives Considered

### Option 1: [Name]
**Description:** [Brief description]
**Pros:** [Benefits]
**Cons:** [Drawbacks]
**Reason not chosen:** [Explanation]

### Option 2: [Name]
**Description:** [Brief description]
**Pros:** [Benefits]
**Cons:** [Drawbacks]
**Reason not chosen:** [Explanation]

---

## Consequences

### Positive
- [Benefit 1]
- [Benefit 2]
- [Benefit 3]

### Negative
- [Drawback 1]
- [Drawback 2]

### Neutral
- [Change that is neither positive nor negative]

---

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| [Risk] | H/M/L | H/M/L | [Strategy] |

---

## Dependencies

- [Dependency 1]
- [Dependency 2]

---

## Related Decisions

- [ADR-XXX: Related Decision]
- [ADR-YYY: Another Related Decision]

---

## Notes

[Any additional notes, context, or references]

---

## Changelog

| Date | Author | Description |
|------|--------|-------------|
| [Date] | [Name] | Created |
```

---

## ADR Naming Convention

File naming: `ADR-NNNN-short-title.md`

Examples:
- `ADR-0001-use-postgresql-for-primary-database.md`
- `ADR-0002-adopt-kubernetes-for-orchestration.md`
- `ADR-0003-event-driven-architecture.md`

## ADR Status Flow

```
Proposed → Accepted → [Deprecated | Superseded]
    ↓
 Rejected
```

## Quick ADR Template (Lightweight)

For smaller decisions, use this minimal format:

```markdown
# ADR-[NUMBER]: [Title]

**Status:** [Status]
**Date:** [Date]

## Context
[Brief context]

## Decision
We will [decision].

## Consequences
- [Consequence 1]
- [Consequence 2]
```
