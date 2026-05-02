# Request for Comments (RFC) Template

---

```markdown
# RFC: [Title]

**RFC Number:** RFC-[NUMBER]
**Author:** [Name]
**Date:** [YYYY-MM-DD]
**Status:** [Draft | Discussion | Final Comment | Accepted | Rejected]
**Reviewers:** [Names]

---

## Summary

[One paragraph summarizing the proposal. This should be understandable without reading the rest of the document.]

---

## Motivation

### Problem Statement
[What problem are we trying to solve?]

### Current State
[How does the current system work? What are its limitations?]

### Why Now?
[Why is this the right time to address this?]

---

## Proposal

### Overview
[High-level description of the proposed change]

### Detailed Design

#### [Component 1]
[Detailed description]

#### [Component 2]
[Detailed description]

### API Changes (if applicable)

```typescript
// Before
interface OldAPI {
  // ...
}

// After
interface NewAPI {
  // ...
}
```

### Data Model Changes (if applicable)

[Describe any changes to data structures or storage]

### Migration Strategy

[How do we get from current state to proposed state?]

---

## Alternatives Considered

### Alternative 1: [Name]

**Description:** [What is this alternative?]

**Pros:**
- [Pro 1]
- [Pro 2]

**Cons:**
- [Con 1]
- [Con 2]

**Why Not Chosen:** [Reason]

### Alternative 2: [Name]

[Same structure as above]

### Do Nothing

**Impact of not implementing this RFC:**
- [Impact 1]
- [Impact 2]

---

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| [Risk 1] | High/Medium/Low | High/Medium/Low | [Mitigation strategy] |
| [Risk 2] | High/Medium/Low | High/Medium/Low | [Mitigation strategy] |

---

## Rollout Plan

### Phase 1: [Name]
- **Scope:** [What's included]
- **Timeline:** [Duration]
- **Success Criteria:** [How we know it worked]

### Phase 2: [Name]
[Same structure]

### Rollback Plan
[How do we revert if something goes wrong?]

---

## Open Questions

1. [Question 1]
2. [Question 2]
3. [Question 3]

---

## Dependencies

- [Dependency 1]
- [Dependency 2]

---

## Security Considerations

[Any security implications of this change]

---

## Performance Considerations

[Any performance implications of this change]

---

## Testing Strategy

[How will this be tested?]

---

## Documentation

[What documentation needs to be created or updated?]

---

## Decision

**Status:** [ ] Approved  [ ] Rejected  [ ] Needs More Discussion

**Date:** [Decision date]

**Rationale:** [If rejected or modified, explain why]

---

## Changelog

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [Date] | [Name] | Initial draft |
```
