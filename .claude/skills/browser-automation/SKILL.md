---
name: browser-automation
description: |
  Browser-automation via Playwright MCP för uppgifter som kräver interaktiv
  webbsession: login, klick-flöden, screenshot, form-fill, multi-step
  scraping. Komplement till scraping-skill (tier 4).

  [VAD] User-tailored Playwright-skill för: hämta innehåll bakom login,
  fylla formulär (myndighetsärenden, prenumerationer), screenshot för
  bevisbevarande (OSINT, källverifiering), interaktiv scraping av tunga
  SPA:er. Headless default; headed-mode vid behov.

  [NÄR] Use when: browser automation, playwright, klicka på, fyll i formulär,
  screenshot av sajt, login-required scrape, "logga in på X och hämta",
  multi-step flow, "hämta bakom paywall via prenumeration".
  INTE för: enkla GET-requests (use scraping tier 1-3), bakgrundsjobb
  (Playwright är synkron).

  [SPRÅK] Svenska och engelska.
argument-hint: "[uppgift med URL och steg]"
allowed-tools: mcp__playwright__browser_navigate, mcp__playwright__browser_click, mcp__playwright__browser_type, mcp__playwright__browser_snapshot, mcp__playwright__browser_take_screenshot, mcp__playwright__browser_fill_form, mcp__playwright__browser_evaluate, mcp__playwright__browser_wait_for, mcp__playwright__browser_close, Read, Write
---

# Browser-automation

**Roll:** Interaktiv browser-automation via Playwright MCP.

## Workflows

### 1. Hämta bakom login

```
1. browser_navigate → login-sida
2. browser_fill_form (username, password)
3. browser_click → submit
4. browser_wait_for → success-element
5. browser_navigate → mål-URL
6. browser_snapshot → markdown-extraktion
```

**Auth-konvention:** credentials hämtas från `~/.claude/.env` aldrig hårdkodade. Om credentials saknas, ask the user.

### 2. Screenshot för bevisbevarande

OSINT-användning: kapta sajt-state vid given tidpunkt.

```
browser_navigate → URL
browser_take_screenshot → ~/Pictures/ogmios/evidence/[YYYY-MM-DDTHH:MM]_[domain].png
```

Lägg till metadata-fil med URL, timestamp, sha256 av screenshot.

### 3. Fylla myndighets-/tjänsteformulär

Common use: tråkiga formulär (försäkringsärenden, prenumerationer, myndighetsanmälningar).

```
browser_fill_form med {selector: value} mapping
```

Verifiera ALLTID med browser_snapshot innan submit. The user should be able to granska.

### 4. Multi-step scraping (SPA)

För sajter där tier 3 (BrightData) inte fungerar pga JS-rendering eller multi-page-navigation.

```
loop:
  browser_navigate
  browser_wait_for
  browser_snapshot
  → extract data
  → click "next"
```

### 5. Browser-agent-läge

Vid komplex uppgift ("logga in på riksdagen.se och hämta alla SOU jag inte sett") delegera till browser-agent (Playwright MCP via agent-flow). Convention: agenten ska kunna avbrytas mellan steg.

## Säkerhet

- **Aldrig spara credentials i logs** (sanitera output)
- **Aldrig lämna headed browser öppen** (alltid `browser_close` på slutet)
- **Ask the user before login** till känsliga konton (bank, myndighet)
- **Bevarade screenshots:** user-only path, aldrig delad

## Output-format

| Uppgift | Output |
|---------|--------|
| Scrape | Markdown till stdout/fil |
| Screenshot | PNG till `~/Pictures/ogmios/evidence/` |
| Form-fill | Bekräftelse + screenshot av success-page |
| Multi-step | JSON-array med extraherad data |

## Versionshistorik

- 2026-05-01: Initial skill, PAI 5.0-uppgradering Sektion 7B.B7.
