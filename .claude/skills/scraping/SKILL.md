---
name: scraping
description: |
  Web scraping-skill med 4-tier-strategi: WebFetch (snabb, statisk),
  searxng (sök-driven), BrightData scrape_as_markdown (anti-bot,
  JS-renderad), Playwright (interaktiv, login-required). Väljer rätt
  verktyg per mål-URL.

  [VAD] User-tailored scraping för OSINT, omvärldsbevakning, källverifiering.
  Default: börja billigast (WebFetch), eskalera vid behov. BrightData för
  Cloudflare/anti-bot-skyddade sajter. Playwright för login eller tunga
  SPA:er. Svensk press, ryska källor, ukrainska kanaler kontextualiserade.

  [NÄR] Use when: scrapa, scrape, hämta sida, fetch URL, crawl, extract content,
  läs hemsida, fånga artikel, mirror page, extract markdown, anti-bot.
  INTE för: webbsökning (use searxng eller exa), arkivering (use Wayback).

  [SPRÅK] Svenska och engelska. Output-content matchar källspråk.
argument-hint: "[URL eller scraping-mål]"
allowed-tools: WebFetch, Bash, mcp__brightdata__scrape_as_markdown, mcp__brightdata__discover, mcp__searxng__searxng_web_search, mcp__playwright__browser_navigate, mcp__playwright__browser_snapshot
---

# Scraping

**Roll:** 4-tier scraping-strategi.

## 4-tier-eskalering

### Tier 1: WebFetch (default)
Snabbt, gratis, fungerar för 70% av sajter. Statisk HTML, ingen JS-rendering.

```
WebFetch URL prompt="Extract main article text"
```

### Tier 2: searxng (sök-driven)
När du vet ungefärligt mål men inte exakt URL. Söker först, hämtar bästa träff.

```
mcp__searxng__searxng_web_search query
mcp__searxng__web_url_read url
```

### Tier 3: BrightData scrape_as_markdown
För Cloudflare, anti-bot, JS-rendering, sajter som blockerar enkla bots.

```
mcp__brightdata__scrape_as_markdown URL
mcp__brightdata__discover URL  # för länk-discovery
```

### Tier 4: Playwright (interaktiv)
Login-required, multi-step (klicka först, sedan extrahera), tunga SPA.

```
mcp__playwright__browser_navigate URL
mcp__playwright__browser_snapshot
mcp__playwright__browser_evaluate "..." # för dynamiskt innehåll
```

## Beslutsregler

| Sajt-typ | Tier |
|----------|------|
| Vanlig blog / Wikipedia / nyhetsartikel utan paywall | 1 |
| Okänd URL men känt ämne | 2 |
| Cloudflare-skyddad / Reddit / X (om publik) / sajt som returnerar 403 mot bot | 3 |
| Kräver login / behöver klick / tung SPA | 4 |

## Domain-specific defaults

| Domän | Tier-strategi |
|-------|---------------|
| Svenska myndigheter (riksdagen, regeringen) | Tier 1 |
| Ryska state media (TASS, RIA) | Tier 3 (anti-bot) |
| Ukrainska Telegram-kanaler | Tier 4 (Playwright eller Telegram-API) |
| LinkedIn-profil/post (publik) | LinkedIn MCP > Tier 4 |
| Bluesky | Bluesky MCP, ej scraping |
| Akademiska papers (arXiv, PubMed) | arxiv MCP > Tier 1 |
| Kultur/media (DN, SvD med paywall) | Tier 1 (öppna ingress), Tier 3 om paywall-bypass via gift link |

## Output-format

Markdown alltid. Behåll källspråk. Lägg till metadata-block överst:

```markdown
---
url: [original]
fetched: 2026-05-01T10:30:00Z
tier: 3
title: [extracted title]
---

[content]
```

## Arkivering

For relevant content, offer to save to the user's vault via the `archive-to-vault` skill (typically routes to a sources MOC or an unsorted inbox).

## Versionshistorik

- 2026-05-01: Initial skill, PAI 5.0-uppgradering Sektion 7B.B4.
