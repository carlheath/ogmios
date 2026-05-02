---
name: apify
description: |
  Apify-plattformen för platforms-specifik scraping bortom WebFetch/BrightData.
  Stöd för 5 prioriterade plattformar: LinkedIn (utöver MCP), Instagram,
  YouTube (kommentarer + meta), Google Maps, Facebook (publikt). Använder
  APIFY_TOKEN från ~/.claude/.env.

  [VAD] User-tailored Apify-skill för OSINT och omvärldsbevakning.
  Kompletterar scraping-skill för plattformar där tier 1-4 inte räcker.
  Cost-medvetenhet: varje run kostar credits, börja smalt.

  [NÄR] Use when: apify, scraping LinkedIn deep, Instagram-scraping,
  YouTube-kommentarer, Google Maps reviews, Facebook publik sida,
  "platform-specifik scraping", "djup-scrape Instagram-profil".
  INTE för: vanlig sajt (use scraping tier 1-3), single LinkedIn-post (use linkedin MCP).

  [SPRÅK] Svenska och engelska.
argument-hint: "[plattform + URL/söksträng]"
allowed-tools: Bash, Read, WebFetch
---

# Apify

**Roll:** Platforms-specifik djup-scraping via Apify-aktörer.
**Auth:** APIFY_TOKEN i `~/.claude/.env`.

## 5 prioriterade plattformar

### 1. LinkedIn (deep)
LinkedIn MCP ger basal data. Apify-aktörer ger:
- Hela aktivitetshistoriken på en profil
- Företagets fulla anställdslista (om publikt)
- Sökresultat över många profiler

Aktör: `apify/linkedin-profile-scraper` eller `bebity/linkedin-jobs-scraper`

### 2. Instagram
- Profil-data, posts, reels-meta
- Kommentarer (för OSINT/sentiment)

Aktör: `apify/instagram-scraper`

### 3. YouTube
youtube-transcript MCP ger transkript. Apify ger:
- Kommentarer (sentiment-analys, OSINT)
- Channel-meta (alla videos)
- Sökresultat

Aktör: `streamers/youtube-scraper`

### 4. Google Maps
Reviews, kontaktinfo, öppettider för platser. För research kring
fysiska platser (user-domainer: säkerhet/kris-anläggningar).

Aktör: `compass/google-maps-extractor`

### 5. Facebook (endast publikt)
Publika sidor, gruppposts om publika, evenemang.

Aktör: `apify/facebook-pages-scraper`

## Användning

```bash
# Generic Apify call via API
curl -X POST "https://api.apify.com/v2/acts/${ACTOR_ID}/runs?token=${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"startUrls": [{"url": "..."}], "maxItems": 50}'

# Hämta resultat
curl "https://api.apify.com/v2/datasets/${DATASET_ID}/items?token=${APIFY_TOKEN}"
```

## Cost-disciplin

- **Börja med maxItems: 10-50** för validering
- Om resultat ser rätt ut, scale upp
- Logga runs till `~/.claude/logs/apify-runs.jsonl` med kostnad
- Warn the user vid run > $1

## Use cases

| Scenario | Aktör | Förväntad cost |
|----------|-------|----------------|
| Bakgrundskoll på person (LinkedIn deep) | linkedin-profile-scraper | $0.10-0.50 |
| Företagsanställda för OSINT | linkedin-jobs-scraper | $1-5 |
| Sentiment-analys YouTube-kommentarer på politiker-video | youtube-scraper | $0.20-1 |
| Bakgrund på fysisk plats (krisscenario) | google-maps-extractor | $0.10-0.30 |

## Versionshistorik

- 2026-05-01: Initial skill, PAI 5.0-uppgradering Sektion 7B.B5.
