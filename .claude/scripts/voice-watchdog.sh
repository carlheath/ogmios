#!/bin/bash
# voice-watchdog.sh — pings voice-server /health, kickstarts on failure.
# Runs every 5 min via com.ogmios.voicewatchdog plist.

set -uo pipefail

LOG="${HOME}/.claude/logs/voice-server-incidents.jsonl"
HEALTH_URL="http://localhost:8888/health"
LABEL="com.paivoice.server"
NOW="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

mkdir -p "$(dirname "$LOG")"

log_event() {
  local reason="$1"
  printf '{"ts":"%s","reason":"%s","watchdog":true}\n' "$NOW" "$reason" >> "$LOG"
}

if curl -s -m 3 -o /dev/null "$HEALTH_URL" 2>/dev/null; then
  exit 0
fi

log_event "watchdog-detected-unhealthy"

if [ -n "${UID:-}" ]; then
  TARGET="gui/${UID}/${LABEL}"
else
  TARGET="gui/$(id -u)/${LABEL}"
fi

if launchctl kickstart -k "$TARGET" 2>/dev/null; then
  log_event "watchdog-kickstart-issued"
  sleep 4
  if curl -s -m 3 -o /dev/null "$HEALTH_URL" 2>/dev/null; then
    log_event "watchdog-recovery-success"
    exit 0
  else
    log_event "watchdog-recovery-failed-server-still-down"
    exit 1
  fi
fi

log_event "watchdog-kickstart-command-failed"
exit 1
