#!/bin/bash
# Status line for Claude Code terminal
# Shows: AI name, directory, git info, algorithm phase

DA="${DA:-AI}"
CACHE_DIR="/tmp/${DA,,}-statusline"
mkdir -p "$CACHE_DIR" 2>/dev/null

# Git info (cached 30s)
GIT_CACHE="$CACHE_DIR/git"
if [ ! -f "$GIT_CACHE" ] || [ $(($(date +%s) - $(stat -f %m "$GIT_CACHE" 2>/dev/null || echo 0))) -gt 30 ]; then
  if git rev-parse --is-inside-work-tree &>/dev/null; then
    BRANCH=$(git branch --show-current 2>/dev/null || echo "???")
    DIRTY=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')
    echo "${BRANCH}${DIRTY:+ (+$DIRTY)}" > "$GIT_CACHE"
  else
    echo "" > "$GIT_CACHE"
  fi
fi
GIT_INFO=$(cat "$GIT_CACHE" 2>/dev/null || echo "")

# Algorithm phase (cached 30s)
PHASE_CACHE="$CACHE_DIR/phase"
if [ ! -f "$PHASE_CACHE" ] || [ $(($(date +%s) - $(stat -f %m "$PHASE_CACHE" 2>/dev/null || echo 0))) -gt 30 ]; then
  PAI_DIR="${PAI_DIR:-$HOME/.claude}"
  LATEST=$(ls -t "$PAI_DIR/memory/WORK"/*/PRD.md 2>/dev/null | head -1)
  if [ -n "$LATEST" ]; then
    PHASE=$(grep -m1 "^phase:" "$LATEST" 2>/dev/null | sed 's/phase: //' || echo "")
    PROGRESS=$(grep -m1 "^progress:" "$LATEST" 2>/dev/null | sed 's/progress: //' || echo "")
    if [ -n "$PHASE" ] && [ "$PHASE" != "complete" ]; then
      echo "[$PHASE $PROGRESS]" > "$PHASE_CACHE"
    else
      echo "" > "$PHASE_CACHE"
    fi
  else
    echo "" > "$PHASE_CACHE"
  fi
fi
ALGO_INFO=$(cat "$PHASE_CACHE" 2>/dev/null || echo "")

# Build status line
DIR=$(basename "$PWD")
TIME=$(date +%H:%M)

# Responsive: check terminal width
COLS=${COLUMNS:-80}
if [ "$COLS" -lt 60 ]; then
  echo "$DA | $DIR $TIME"
elif [ "$COLS" -lt 100 ]; then
  echo "$DA | $DIR ${GIT_INFO:+[$GIT_INFO]} $TIME"
else
  echo "$DA | $DIR ${GIT_INFO:+git:$GIT_INFO} ${ALGO_INFO} $TIME"
fi
