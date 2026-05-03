# Philosophy

The principles that shape Ogmios.

## 1. System > Model

A better-architected system beats a smarter model. Most of what Ogmios does is plumbing: the right context delivered at the right time, the right specialists invoked, the right artefacts persisted.

When the underlying model improves, a well-architected system gets better automatically. When the model regresses on a specific task, the system absorbs the regression. The model is fungible; the architecture is durable.

This implies: invest in the architecture. Don't try to fix architectural problems by throwing more model at them.

## 2. Code before prompts

If a behaviour can be enforced in code, enforce it in code. Prompts are for orchestration and creativity, not for trying to make the model behave deterministically.

Examples:
- Mode classification (MINIMAL / NATIVE / ALGORITHM) is decided by the prompt-processor hook, not asked of the model.
- The capability audit is run by `CapabilityAudit.hook.ts`, not "self-reported" by the model.
- Skill selection is suggested by `semantic-router.ts`, not always inferred by the model.

If you find yourself writing the same instruction in multiple skills, that's a signal it should move into a hook or a setting.

## 3. Skills before search

When facing a domain task, prefer pre-loaded methodology over runtime web search. A skill is a curated, opinionated take on how to do a thing well. It loads instantly, has no external dependencies, and reflects accumulated taste.

Web search is for new information, not for "how do I write an academic paper?". The latter is a skill.

## 4. Delegate research, synthesize in main context

Specialised agents have their own contexts and tool whitelists. Send them out to gather; receive condensed synthesis. The main context stays clean for what it does best: connecting things.

A typical pattern:

```
You: "Write a chronicle about X"
  ↓
chronicle-researcher (agent) gathers sources, voice markers, verified facts
  ↓
Main context writes the chronicle using those inputs
```

The main context never accumulates 50 raw web pages. It accumulates a 1-page brief.

## 5. Lagom

Swedish: "just right". Solve the current problem. Solve it well. Don't invent the next ten problems while you're at it.

This applies at every layer: skills are specific not universal, hooks fire only when matched, agents have whitelisted tools, the Algorithm is invoked only for non-trivial work.

When tempted to add a feature, ask: would I notice if this were missing for a month? If no, defer it.

## 6. Local-first

All data in `~/.claude/`. The user's filesystem is the storage layer, the user's editor is the primary interface, the user's terminal is the orchestration surface.

No SaaS. No external database. No telemetry that the user didn't opt into.

This has implications:
- Memory is in markdown, readable forever
- Configuration is in YAML and JSON, editable in any text editor
- Logs are in JSONL, greppable
- Voice is optional and pluggable
- Cross-vendor APIs are opt-in per agent

## 7. Voice in the user's language

The model talks back in whatever language the user used. Voice (audio output, when configured) speaks English by default but text always matches input.

The Ogmios "voice" — meaning the writing style — is loaded from `memory/USER/VOICE.md`. The user defines what their voice is; the AI matches it.

This is anti-AI in tone. AI defaults toward bland, hedged, formulaic prose. Skills and voice profiles fight that.

## 8. Hard-to-vary criteria (Deutsch)

Borrowed from David Deutsch: a good explanation is one that's hard to vary while still doing the work. The Algorithm protocol applies this to ISC criteria: every criterion in the PRD must survive a "could you reformulate this without losing the point?" test.

The same principle applies to skills: a skill should be specific enough that you can't easily replace it with a generic prompt.

## 9. Make the structure visible

Every Algorithm session writes a PRD with explicit phases, criteria, decisions, and verification. Every reflection is captured. Every signal is logged.

This is for two reasons:
1. The user can resume after compaction. The PRD is the state.
2. Patterns can be promoted. The learnings/ directory accumulates evidence.

The opposite — opaque "I'll just figure it out as I go" — works in the moment but doesn't compound.

## 10. The user is competent

Skills assume an intelligent reader. They don't over-explain. They don't pad. They give methodology, examples, anti-patterns, and trust the user to apply judgment.

When a skill needs to challenge the user, it does so directly. No hedging. No "you might want to consider".

This is what makes the system feel like a colleague, not a tutor.

---

*Ogmios v3 ships these principles as a coherent system. The system is the philosophy made tractable.*
