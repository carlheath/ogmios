# Obsidian Integration

Ogmios works with [Obsidian](https://obsidian.md) as a primary note substrate. This is optional; if you don't use Obsidian, the relevant skills are inert.

## What integrates

### Skills
- `obsidian-note` — create/update notes with correct frontmatter
- `obsidian-vault` — vault-wide operations (health, bulk metadata, organisation)
- `archive-to-vault` — route from KNOWLEDGE area to vault
- `atomize-zettel` — atomic-note suggestions after writing

### Agents that write to vault
- `meeting-processor` — meeting notes
- `project-processor` — project reports
- `source-processor` — Readwise/Zotero → vault
- `person-researcher` — person profiles
- `social-researcher` — digital presence

### Skills that save to vault
- `chronicle` — saves to `Unsorted/`
- `op-ed` — saves to `Unsorted/`
- `policy-brief` — saves to `Unsorted/`
- `academic-opponent` — saves to `Unsorted/`
- `gioia-analysis` — saves to `Unsorted/`
- `situation-analysis` — saves to `Unsorted/`

## Configuration

Edit `~/.claude/memory/SYSTEM/OBSIDIAN.md` (rename from `.example` first):

```markdown
# Obsidian Vault Conventions

VAULT_PATH: ~/Obsidian/MyVault
TEMPLATE_FOLDER: Templates/

MOCS:
  - "010 Concepts MOC"
  - "020 Topics MOC"
  - "030 Notes MOC"
  - "040 People MOC"
  - "050 Projects MOC"
  - "060 Texts MOC"
  - "070 Sources MOC"
  - "080 Research MOC"

STATUS_TAGS:
  - status-new
  - status-active
  - status-done
  - status-draft
```

Customise:
- Path to your vault
- Your canonical MOCs (Maps of Content)
- Your status tags

## Frontmatter convention

Every note in your vault should follow:

```yaml
---
MOC: "[[010 Concepts MOC]]"
Created: 2026-05-03
Modified: 2026-05-03
Links:
  - "[[Topic 1]]"
  - "[[Topic 2]]"
tags:
  - status-new
Type:
---
```

### Field rules

- **MOC**: exactly one, from canonical list. Always `"[[NNN Name MOC]]"`.
- **Created / Modified**: YYYY-MM-DD format.
- **Links**: ALL non-status metadata as wikilinks (topics, people, organisations, year markers).
- **tags**: Status ONLY. One value.
- **Type**: empty for manual notes (or template-specific value).

## MCP server

Install the Obsidian MCP server for richest integration:

```bash
claude mcp add obsidian
```

This gives skills `read-note`, `search-vault`, `edit-note`, `create-note`.

Without the MCP, skills can still emit markdown that you save manually.

## obs CLI (optional)

If you have the [Obsidian CLI](https://github.com/Yakitrak/obsidian-cli) wrapper:

```bash
obs vault list-orphans
obs file edit "note title" --frontmatter MOC="[[Concepts MOC]]"
```

The `obsidian-vault` skill knows about this.

## Local REST API

Obsidian's [Local REST API plugin](https://github.com/coddingtonbear/obsidian-local-rest-api) exposes the vault on port 27124 with HTTPS + API key. Useful when MCP isn't enough.

## Folder organisation

Common pattern (configure per vault):

```
{VAULT_PATH}/
├── Atlas/
│   └── MOCs/                # Top-level MOCs
├── Cards/                   # Atomic concept notes (Zettelkasten)
│   └── _index.md
├── Spaces/                  # Project workspaces
│   ├── Work/
│   ├── Research/
│   └── Personal/
├── Sources/                 # Imported sources
│   ├── Zotero/
│   ├── Readwise/
│   └── Web/
├── Templates/               # Read-only
└── Unsorted/                # Inbox for new notes
```

Ogmios doesn't enforce a particular structure. Configure what works for you in `OBSIDIAN.md`.

## Templates

Your vault has templates in `Templates/` (read-only). Ogmios respects them — never modifies them.

The `obsidian-note` skill picks a template based on note type:

| Type | Template |
|------|----------|
| Person | `Person.md` |
| Meeting | `Meeting.md` |
| Concept | `Concept.md` |
| Article | `Article.md` |
| Daily | `Daily.md` |
| Generic | `Note.md` |

If a template is missing, the skill defaults to `Note.md`.

## Workflow patterns

### Capture → atomise

1. Write a chronicle / memo / paper using the relevant skill
2. Skill saves to `Unsorted/`
3. After completion, `atomize-zettel` runs (silently in ALGORITHM mode, or via `/atomize-zettel`)
4. Atomize suggests new Cards / link-ins / updates
5. You approve per row
6. Cards are created with backlinks

### Archive from research

1. `intelligence-researcher` agent gathers material
2. You synthesise in main context
3. Use `extract-entities` skill to find People/Orgs/Places mentioned
4. Approve which become KNOWLEDGE nodes
5. `archive-to-vault` routes the KNOWLEDGE nodes into your vault

### Maintenance

1. `obsidian-vault` skill runs health check
2. Identifies orphans, dead-ends, unresolved links
3. Suggests fixes
4. Per row: create missing notes, fix links, normalise frontmatter

## Anti-patterns

- Creating notes outside `VAULT_PATH`
- Writing to the templates folder
- Inventing MOCs not in your canonical list
- Status tags mixed with topic tags
- Two MOCs on one note
- Hardcoded vault paths in user-authored skills (use `{{VAULT_PATH}}`)
