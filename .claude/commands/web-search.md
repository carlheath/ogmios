---
description: Web search and scraping via remote Brightdata MCP
---

# Web Search (Brightdata MCP)

Sök på webben och scrapa webbsidor via Brightdata's remote MCP-server.

## Tillgängliga verktyg

| Verktyg | Beskrivning |
|---------|-------------|
| `search_engine` | Sök på Google/Bing/Yandex, returnerar SERP-resultat |
| `scrape_as_markdown` | Scrapa webbsida och konvertera till markdown |
| `search_engine_batch` | Flera sökningar samtidigt |
| `scrape_batch` | Scrapa flera URL:er samtidigt |

## Hur du använder

Kör MCP-klienten via bash:

```bash
# Sök på webben
node ~/.claude/tools/brightdata/mcp-client.mjs search_engine '{"query": "din sökfråga"}'

# Scrapa en webbsida
node ~/.claude/tools/brightdata/mcp-client.mjs scrape_as_markdown '{"url": "https://example.com"}'

# Lista alla verktyg
node ~/.claude/tools/brightdata/mcp-client.mjs list-tools
```

## Exempel: Webbsökning

```bash
node ~/.claude/tools/brightdata/mcp-client.mjs search_engine '{"query": "senaste AI-nyheter", "num_results": 5}'
```

## Exempel: Scrapa webbsida

```bash
node ~/.claude/tools/brightdata/mcp-client.mjs scrape_as_markdown '{"url": "https://example.com/article"}'
```

## Parametrar

### search_engine
- `query` (required): Sökfrågan
- `num_results`: Antal resultat (default: 10)
- `engine`: "google", "bing", eller "yandex"
- `country`: Landskod (t.ex. "se", "us")

### scrape_as_markdown  
- `url` (required): URL att scrapa
- `wait_for_selector`: CSS-selektor att vänta på
- `timeout`: Timeout i millisekunder

## Instruktion

När användaren ber om webbsökning eller webbscraping:
1. Kör lämpligt bash-kommando med MCP-klienten
2. Analysera resultatet
3. Presentera relevant information

**OBS:** Detta är en on-demand skill - MCP:n körs endast när du anropar den.
