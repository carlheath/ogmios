---
name: apify
description: |
  Apify platform for platform-specific scraping beyond WebFetch/BrightData.
  Support for 6 priority platforms: LinkedIn (beyond MCP), Instagram,
  YouTube (comments + meta), Google Maps, Facebook (public), and X. Uses
  APIFY_TOKEN from the process environment.

  [WHAT] Apify skill for OSINT and intelligence monitoring. Complements the
  scraping skill for platforms where tiers 1-4 are insufficient.
  Cost awareness: each run costs credits. Start narrow.

  [WHEN] Use when: apify, deep LinkedIn scraping, Instagram scraping,
  YouTube comments, Google Maps reviews, Facebook public page, X posts,
  X follower overlap,
  "platform-specific scraping", "deep-scrape Instagram profile".
  NOT for: regular site (use scraping tier 1-3), single LinkedIn post (use linkedin MCP).

  [LANGUAGE] English and other languages.
argument-hint: "[platform + URL/search string]"
allowed-tools: Bash, Read, WebFetch
---

# Apify

**Role:** platform-specific deep scraping via Apify actors.
**Auth:** `APIFY_TOKEN` in the process environment. Never put it in a URL.

## 6 priority platforms

### 1. LinkedIn (deep)
The LinkedIn MCP provides basic data. Apify actors provide:
- Full activity history on a profile
- A company's full employee list (if public)
- Search results across many profiles

Actor: `apify/linkedin-profile-scraper` or `bebity/linkedin-jobs-scraper`

### 2. Instagram
- Profile data, posts, reels meta
- Comments (for OSINT/sentiment)

Actor: `apify/instagram-scraper`

### 3. YouTube
The youtube-transcript MCP provides transcripts. Apify provides:
- Comments (sentiment analysis, OSINT)
- Channel meta (all videos)
- Search results

Actor: `streamers/youtube-scraper`

### 4. Google Maps
Reviews, contact info, opening hours for locations. For research on physical places.

Actor: `compass/google-maps-extractor`

### 5. Facebook (public only)
Public pages, group posts if public, events.

Actor: `apify/facebook-pages-scraper`

### 6. X

- Post search, profiles, threads, replies, quotes, likes, and media
- Followers, following, verified followers, lists, communities, and overlap

| Need | Actor | Store listing |
|------|-------|---------------|
| Posts and engagement | `xquik/x-tweet-scraper` | [X Tweet Scraper](https://apify.com/xquik/x-tweet-scraper) |
| Audiences and overlap | `xquik/x-follower-scraper` | [X Follower Scraper](https://apify.com/xquik/x-follower-scraper) |

Tweet modes are `legacy`, `tweet`, `tweets`, `search`, `profileTweets`,
`profileReplies`, `profileMedia`, `profileLikes`, `listTweets`, `article`,
`replies`, `quotes`, `thread`, `retweeters`, and `favoriters`.

Follower relations are `followers`, `following`, `verified_followers`,
`list_members`, `list_followers`, and `community_members`.

For post research, use `mode: search`, a bounded `maxItems`, and the `rich`
output variant. For audience comparisons, use multiple `twitterHandles`,
`maxItemsPerTarget`, and `dedupeMode: merge`. `maxItems` caps the whole run.
Non-positive per-target caps are ignored.

## Usage

```bash
# Set ACTOR_ID to a tilde-separated ID, such as xquik~x-tweet-scraper.
# Set MAX_TOTAL_CHARGE_USD to the user's approved run budget.
curl -X POST "https://api.apify.com/v2/actors/${ACTOR_ID}/runs?maxTotalChargeUsd=${MAX_TOTAL_CHARGE_USD}" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"startUrls": [{"url": "..."}], "maxItems": 50}'

# Fetch results
curl "https://api.apify.com/v2/datasets/${DATASET_ID}/items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}"
```

### X input examples

X post search:

```json
{
  "mode": "search",
  "searchTerms": ["open source AI"],
  "maxItems": 10,
  "outputVariant": "rich",
  "fieldStyle": "camelCase",
  "outputPreset": "nested",
  "includeSearchTerms": true,
  "includeUnavailableFields": true
}
```

Follower overlap:

```json
{
  "twitterHandles": ["account_one", "account_two"],
  "relation": "followers",
  "maxItems": 20,
  "maxItemsPerTarget": 10,
  "dedupeMode": "merge",
  "outputMode": "compact",
  "includeTargetMetadata": true,
  "includeUnavailableUsers": true
}
```

## Cost discipline

- Check the live Store listing before each run
- Get explicit approval for the run budget
- Set `maxTotalChargeUsd` on every run
- **Start with `maxItems: 10-50`** for validation
- If results look right, scale up
- Log runs to `~/.claude/logs/apify-runs.jsonl` with cost

## Use cases

| Scenario | Actor |
|----------|-------|
| Background check on person (LinkedIn deep) | linkedin-profile-scraper |
| Company employees for OSINT | linkedin-jobs-scraper |
| Sentiment analysis on YouTube comments | youtube-scraper |
| Background on a physical location | google-maps-extractor |
| X post and thread research | xquik/x-tweet-scraper |
| X audience overlap | xquik/x-follower-scraper |

## Version history

- v3.1 (2026-07-27): add Xquik X research and secure bounded runs.
- v3.0 (2026-05-02): initial public release.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
