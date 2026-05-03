# Voice (optional)

Voice is a notification mechanism in Ogmios — not a primary output channel. The system works fully without voice.

## Skip this if

- You don't want audio notifications
- You're working in shared spaces where voice would be disruptive
- You don't have an ElevenLabs account

In any of those cases: leave `voiceEnabled: false` in `~/.claude/settings.json`. Skip the rest of this doc.

## What voice does

When configured, the assistant speaks brief audio cues at key moments:

- Session start: welcome greeting
- Algorithm phase transitions: "Entering the Think phase."
- Stop hook: "Done." or a short summary
- Mid-session via `say` script: "Insight: root cause found."

Voice is in English (regardless of session language). Text in the terminal still matches your input language.

## Setup

### 1. Get an ElevenLabs voice ID

Sign up at [elevenlabs.io](https://elevenlabs.io). Pick or create a voice. Copy the voice ID.

### 2. Configure

```bash
$EDITOR ~/.claude/.env
```

Add:
```
ELEVENLABS_API_KEY=your-key
DA_VOICE_ID=your-voice-id
```

### 3. Enable

```bash
$EDITOR ~/.claude/settings.json
```

Set `"voiceEnabled": true`.

### 4. Start the voice server

The voice system uses a small local server (default port 8888). The watchdog starts it on demand:

```bash
~/.claude/scripts/voice-watchdog.sh start
```

To check status:
```bash
~/.claude/scripts/voice-watchdog.sh status
```

To stop:
```bash
~/.claude/scripts/voice-watchdog.sh stop
```

### 5. Test

```bash
~/.claude/scripts/say "Voice is working"
```

If you hear it, you're set.

## Voice in Algorithm mode

The Algorithm protocol (defined in `~/.claude/system/Algorithm.md`) announces phase transitions when voice is enabled:

```bash
curl -s -X POST ${VOICE_SERVER_URL}/notify \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"Entering the Think phase.\", \"voice_id\": \"${DA_VOICE_ID}\", \"voice_enabled\": true}"
```

If voice is disabled, the call is a no-op.

## Mid-session voice

You can call `say` from the command line OR the assistant can call it via Bash for significant moments:

```bash
~/.claude/scripts/say --kind insight "Root cause found in connection pool config"
~/.claude/scripts/say --kind decision "Pivoting from approach A to approach B"
~/.claude/scripts/say --kind blocker "Need API key for forge-coder"
~/.claude/scripts/say --kind milestone "Phase 3 of refactor complete"
```

The kinds map to slightly different prefixes (configurable).

Best practice: use sparingly. Overuse turns voice into noise.

## Voice cost

ElevenLabs charges per character generated. Default voice notifications are short (≤80 characters). A heavy day might be a few hundred characters total.

## Privacy

Voice generation happens at ElevenLabs. The text you ask to be spoken is sent to their API. Don't speak sensitive content.

## Disabling voice mid-session

```bash
$EDITOR ~/.claude/.env
# Remove or empty DA_VOICE_ID
```

Or in `settings.json`:
```json
"voiceEnabled": false
```

## Custom voices per agent

Edit `~/.claude/hooks/voice-mappings.ts` to map specific agents or skills to different voice IDs.

## Anti-patterns

- Voice on every tool call (overwhelming)
- Voice for short trivial responses (the Stop hook covers session end)
- Long sentences in voice messages (read latency)
- Sensitive content via voice (goes through ElevenLabs)

## Troubleshooting

### "Voice not playing"
1. `voiceEnabled: true` in settings.json?
2. `DA_VOICE_ID` and `ELEVENLABS_API_KEY` in `.env`?
3. Voice server running? (`voice-watchdog.sh status`)
4. ElevenLabs API quota? (check at elevenlabs.io)

### "Voice plays but with wrong voice"
Check `DA_VOICE_ID` matches the voice you intended. Voice IDs are unique per voice.

### "Voice plays in wrong language"
The voice ID determines language. Pick a voice trained on your target language.
