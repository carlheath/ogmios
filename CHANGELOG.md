# Changelog

## v3.1.0 — 2026-05-30

Maintenance release. Three latent bugs in the activation/telemetry path, found and
fixed in the author's working configuration, ported here. No breaking changes.

### Fixed
- **Skill auto-activation never fired.** A high-confidence phrase match is the strongest
  routing signal, but activation was gated solely on an `auto_activate` flag that the v3
  triggers config does not carry. The mandatory-activation block was therefore dead code,
  and the strongest matches fell through to the weakest "low confidence — verify intent"
  nudge. Now activates on `confidence === 'high'` (with `auto_activate` as an optional
  opt-in override). (`hooks/semantic-router.ts`)
- **Delegation telemetry went blind.** The harness emits the subagent tool as `Agent`
  (formerly `Task`). Hooks and matchers keyed only on `Task` silently stopped firing on
  every delegation, so `DelegationGuard`'s specialist-routing nudge and `CapabilityAudit`'s
  invocation log both went dark. All matchers and internal guards now accept `Task|Agent`.
  (`settings.json`, `hooks/DelegationGuard.hook.ts`, `hooks/CapabilityAudit.hook.ts`)
- Translated remaining Swedish strings in the auto-activation reminder block (never
  surfaced before the activation fix above) and in the hook comments touched here.

### Changed
- Added `Agent(*)` to the permission allowlist for parity with the renamed subagent tool.

### Removed
- `INVENTORY.csv` — internal depersonalization migration manifest, a working artifact that
  did not belong in the public tree. Now gitignored.

## v3.0.0 — 2026-05-03

Major rewrite. Not backward-compatible with v2.

### Added
- 62 domain skills (was 28 in v2)
- 16 specialised agents including 4 cross-vendor (Gemini, GPT-5)
- The Algorithm v3.0 with hard-floor capability enforcement and Deutsch hard-to-vary criteria
- Capability-name audit gate
- SkillGuard hook (blocks phantom skill invocations)
- DelegationGuard hook (nudges from `general-purpose` to specialists)
- RatingCapture hook (1-10 satisfaction signals)
- CapabilityAudit hook (PostToolUse verification)
- Dual-memory architecture: project auto-memory + curated global, with `promote-memory` skill
- Cross-vendor agents:
  - `gemini-researcher` — long-context (2M tokens) via Gemini Pro 2.5
  - `cato-auditor` — parallel review with Gemini + GPT-5
  - `forge-coder` — production code via GPT-5 direct API
  - `image-creator` — Gemini Nano Banana Pro / GPT-Image-1
- Idempotent installer (`install.sh`) with backup, doctor mode, bootstrap
- `bootstrap.ts` for placeholder substitution (`{{PRINCIPAL_NAME}}`, `{{DA_NAME}}`, etc.)
- Skill suite for Zettelkasten / Obsidian: `obsidian-note`, `obsidian-vault`, `atomize-zettel`, `archive-to-vault`
- Intelligence pipeline (4 skills): signal → structure → context → synthesis
- OSINT skills: `person-osint`, `financial-osint`, `osint-network`
- Analysis methodologies: `root-cause-analysis`, `systems-thinking`, `situation-analysis`, `extract-wisdom`
- Writing skills: `chronicle`, `op-ed`, `policy-brief`, `talking-points`, `social-post`, `teleprompter`, `email-register`, `presentation`, `aphorism`
- Documentation: `PHILOSOPHY.md`, `INSPIRATION.md`, `CHANGELOG.md`, full `docs/`
- Memory templates for `USER/` (VOICE, STACK, INTERACTION, TELOS/*)
- `SYSTEM/ARCHITECTURE.md`, `SYSTEM/PATTERNS.md`, `SYSTEM/SKILLS-AGENTS-MCP.md`, `SYSTEM/OBSIDIAN.md.example`
- `depersonalize-check.sh` made config-driven (with `depersonalize-config.sh.example`)

### Changed
- All skills and agents now in English by default (was bilingual SV/EN with SV bias)
- Skills renamed for international audience:
  - `carl-kronika` → `chronicle`
  - `debatt` → `op-ed`
  - `pm-policy` → `policy-brief`
  - `talepunkter` → `talking-points`
  - `some` → `social-post`
  - `prompt-manus` → `teleprompter`
  - `bpe` → `email-register`
  - `extrahera-visdom` → `extract-wisdom`
  - `extrahera-entiteter` → `extract-entities`
  - `granska` → `fact-check`
  - `arkivet-anteckning` → `obsidian-note`
  - `arkivet-forvaltning` → `obsidian-vault`
  - `arkivera-till-valvet` → `archive-to-vault`
  - `atomera` → `atomize-zettel`
  - `omvarld-{signal,struktur,kontext,syntes}` → `intelligence-{signal,structure,context,synthesis}`
  - `osint-natverk` → `osint-network`
  - `ekonomisk-osint` → `financial-osint`
  - `bild` → `image-creator`
  - `ljud-arbete` → `audio-pipeline`
  - `rotorsaksanalys` → `root-cause-analysis`
  - `systemtankande` → `systems-thinking`
  - `situationsanalys` → `situation-analysis`
  - `aforism` → `aphorism`
  - `promotera-minne` → `promote-memory`
  - `thinking-rad` → `thinking-council`
  - `thinking-hotmodell` → `thinking-threatmodel`
- `Algorithm.md` — major rewrite for English, generic, hard-floor enforcement, capability audit gate
- `Capabilities.md` — clean enumeration of 10 thinking-skills
- `behaviour.md` — generic behavioural rules
- `AGENTS.md` — full registry with cross-vendor section
- `SKILLS-INDEX.md` — v3 organisation
- `settings.json` — uses `${HOME}` and `${PAI_DIR}` not hardcoded paths
- `CLAUDE.md` — placeholder-driven, configurable identity
- All hooks scrubbed of personal paths

### Removed
- `svensk-skrift` skill — Swedish-personal voice editor (not portable)
- `carl-kronika` (replaced by generic `chronicle`)
- TELOS-specific hooks (TelosSummarySync)
- Vault-specific scripts (`obs`, `vault-health`, `daily-vault-summary.sh`, `generate-telos-summary`)
- Personal data in all skills, agents, hooks, scripts (verified by depersonalize-check.sh)

### Migration from v2

If you're upgrading a v2 install, follow this path:
1. Back up your `~/.claude/`
2. Run the v3 installer with `--doctor` first to see what would change
3. Note that skill names have changed — your invocation patterns may need updating
4. The Algorithm protocol has new gates (capability audit) — your existing PRDs are still readable but new ones use the new format

## v2.0.0 — March 2026

Previous release. Skills marked v2 in earlier docs.

### Highlights
- The Algorithm 7-phase protocol with PRD tracking
- 5 thinking skills (firstprinciples, council, redteam, threatmodel, science)
- 25+ domain skills, mostly bilingual SV/EN
- Semantic routing
- Learnings pipeline
- Rules system

(See git history for full v2 details.)
