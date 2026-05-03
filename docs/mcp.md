# MCP Integration

Model Context Protocol (MCP) servers extend Claude Code with structured access to external systems.

## What's MCP

Anthropic-defined protocol where a server exposes tools (functions) to Claude. Examples: Zotero, GitHub, Obsidian, LinkedIn.

## On-demand loading

Ogmios uses ToolSearch (deferred tool loading) to avoid loading every MCP tool's schema at session start. Schemas load only when needed.

The `load-mcp-registry.ts` SessionStart hook populates the registry with tool descriptions. When you (or the model) want to use a tool, you call `ToolSearch` first to load its schema, then invoke it.

This saves ~140k tokens per session.

## Configuring MCP servers

Two approaches:

### A. CLI
```bash
claude mcp add server-name
```

This walks you through configuration.

### B. JSON file

`~/.claude/.mcp.json` (project-scoped) or `~/.mcp.json` (global):

```json
{
  "mcpServers": {
    "exa": {
      "command": "uvx",
      "args": ["mcp-server-exa"],
      "env": {
        "EXA_API_KEY": "your-key"
      }
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

## Recommended servers

The Ogmios skills assume these servers are useful (configure as needed):

| Server | Use | Required for |
|--------|-----|--------------|
| `context7` | Library docs | engineering, architecture skills |
| `sequential-thinking` | Step-by-step reasoning | thinking-* skills (optional) |
| `exa` | AI-powered web search | scraping, intelligence-* |
| `searxng` | Private metasearch | scraping (Tier 2) |
| `brightdata` | Anti-bot scraping | scraping (Tier 3) |
| `playwright` | Browser automation | scraping (Tier 4), browser-automation |
| `obsidian` | Vault read/write | obsidian-* skills, archive-to-vault |
| `zotero` | Academic library | academic, source-processor |
| `arxiv` | Paper search | academic, ml-researcher |
| `huggingface` | Model search | ml-researcher |
| `github` | Repo operations | code-engineer, forge-coder |
| `bluesky` | Social monitoring | social-researcher |
| `linkedin` | Professional profiles | person-osint, person-researcher |
| `youtube-transcript` | Video transcripts | extract-wisdom, audio-pipeline |

## Privacy

MCP server choices are per-user. Some servers are local (`obsidian`, `playwright`); others phone home (`exa`, `brightdata`, `linkedin`).

Read the server's documentation before connecting.

## Skill / MCP composition

The pattern: skill defines methodology, MCP provides data.

Example: `obsidian-note` skill knows how to structure a note. The `obsidian` MCP server actually creates the file in your vault.

Without the MCP, the skill can still emit the markdown content — you just save it manually.

## Anti-patterns

- Connecting MCP servers you don't use (wastes context tokens — disable in `.mcp.json`)
- Hardcoding API keys in `.mcp.json` instead of env vars
- Using MCP for trivial tasks where a script would do
- Reimplementing MCP capabilities in skills

## Reading more

- [Anthropic MCP docs](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)
- `~/.claude/hooks/load-mcp-registry.ts` — registry loading logic
- `~/.claude/scripts/mcp-activate.sh` — activation helper
