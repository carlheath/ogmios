#!/bin/bash
# Ogmios PAI Statusline (v2)
# Responsive: adapts to terminal width
# Cached: heavy operations cached to /tmp/

# Colors
BLUE='\033[34m'
GREEN='\033[32m'
YELLOW='\033[33m'
CYAN='\033[36m'
DIM='\033[2m'
RESET='\033[0m'
MAGENTA='\033[35m'

DA_NAME="${DA:-Ogmios}"
DIR_NAME=$(basename "$(pwd)")
TIME=$(date +"%H:%M")
COLS=${COLUMNS:-$(tput cols 2>/dev/null || echo 80)}

# --- Cached: Git info (30s) ---
GIT_CACHE="/tmp/ogmios-git-cache"
GIT_INFO=""
if git rev-parse --git-dir > /dev/null 2>&1; then
    if [ ! -f "$GIT_CACHE" ] || [ $(($(date +%s) - $(stat -f %m "$GIT_CACHE" 2>/dev/null || echo 0))) -gt 30 ]; then
        BRANCH=$(git branch --show-current 2>/dev/null || echo "detached")
        DIRTY=""
        if ! git diff --quiet 2>/dev/null || ! git diff --cached --quiet 2>/dev/null; then
            DIRTY="*"
        fi
        echo "${BRANCH}${DIRTY}" > "$GIT_CACHE"
    fi
    GIT_RAW=$(cat "$GIT_CACHE" 2>/dev/null)
    if [ -n "$GIT_RAW" ]; then
        if [[ "$GIT_RAW" == *"*" ]]; then
            GIT_INFO="${BLUE}git:${RESET}${GIT_RAW%?}${YELLOW}*${RESET}"
        else
            GIT_INFO="${BLUE}git:${RESET}${GIT_RAW}"
        fi
    fi
fi

# --- Cached: Ratings sparkline (60s) ---
RATINGS_CACHE="/tmp/ogmios-ratings-cache"
RATINGS_INFO=""
SIGNALS_FILE="${PAI_DIR:-$HOME/.claude}/MEMORY/learnings/signals.jsonl"

if [ ! -f "$RATINGS_CACHE" ] || [ $(($(date +%s) - $(stat -f %m "$RATINGS_CACHE" 2>/dev/null || echo 0))) -gt 60 ]; then
    if [ -f "$SIGNALS_FILE" ]; then
        # Extract numeric ratings, last 10
        RATINGS=$(grep '"type":"rating"' "$SIGNALS_FILE" 2>/dev/null | tail -10 | sed 's/.*"value":"\([0-9]*\)".*/\1/')
        if [ -n "$RATINGS" ]; then
            # Calculate average
            SUM=0
            COUNT=0
            SPARK=""
            BLOCKS=("▁" "▂" "▃" "▄" "▅" "▆" "▇" "█")
            while IFS= read -r r; do
                SUM=$((SUM + r))
                COUNT=$((COUNT + 1))
                # Map 1-10 to block index 0-7
                IDX=$(( (r - 1) * 7 / 9 ))
                SPARK="${SPARK}${BLOCKS[$IDX]}"
            done <<< "$RATINGS"
            if [ $COUNT -gt 0 ]; then
                AVG=$(echo "scale=1; $SUM / $COUNT" | bc 2>/dev/null || echo "?")
                echo "★${AVG} ${SPARK}" > "$RATINGS_CACHE"
            else
                echo "" > "$RATINGS_CACHE"
            fi
        else
            echo "" > "$RATINGS_CACHE"
        fi
    else
        echo "" > "$RATINGS_CACHE"
    fi
fi
RATINGS_RAW=$(cat "$RATINGS_CACHE" 2>/dev/null)
if [ -n "$RATINGS_RAW" ]; then
    RATINGS_INFO="${MAGENTA}${RATINGS_RAW}${RESET}"
fi

# --- Cached: Algorithm phase (30s) ---
ALGO_CACHE="/tmp/ogmios-algo-cache"
ALGO_INFO=""
WORK_DIR="${PAI_DIR:-$HOME/.claude}/MEMORY/WORK"

if [ ! -f "$ALGO_CACHE" ] || [ $(($(date +%s) - $(stat -f %m "$ALGO_CACHE" 2>/dev/null || echo 0))) -gt 30 ]; then
    ALGO_FOUND=""
    if [ -d "$WORK_DIR" ]; then
        # Find most recent PRD that is NOT complete
        for dir in $(ls -1r "$WORK_DIR" 2>/dev/null | grep -v "^_\|^completed\|^ogmios\|^\."); do
            PRD="$WORK_DIR/$dir/PRD.md"
            if [ -f "$PRD" ]; then
                PHASE=$(grep "^phase:" "$PRD" 2>/dev/null | head -1 | sed 's/phase: *//')
                PROGRESS=$(grep "^progress:" "$PRD" 2>/dev/null | head -1 | sed 's/progress: *//')
                if [ -n "$PHASE" ] && [ "$PHASE" != "complete" ]; then
                    PHASE_UPPER=$(echo "$PHASE" | tr '[:lower:]' '[:upper:]')
                    if [ -n "$PROGRESS" ]; then
                        ALGO_FOUND="▸${PHASE_UPPER} ${PROGRESS}"
                    else
                        ALGO_FOUND="▸${PHASE_UPPER}"
                    fi
                    break
                fi
            fi
        done
    fi
    echo "$ALGO_FOUND" > "$ALGO_CACHE"
fi
ALGO_RAW=$(cat "$ALGO_CACHE" 2>/dev/null)
if [ -n "$ALGO_RAW" ]; then
    ALGO_INFO="${YELLOW}${ALGO_RAW}${RESET}"
fi

# --- Responsive output ---
# Build segments
SEG_NAME="${CYAN}${DA_NAME}${RESET}"
SEG_DIR="${GREEN}${DIR_NAME}${RESET}"
SEG_TIME="${DIM}${TIME}${RESET}"

# Assemble based on width
if [ "$COLS" -lt 50 ]; then
    # Narrow: name | time
    echo -e "${SEG_NAME} | ${SEG_TIME}"
elif [ "$COLS" -lt 80 ]; then
    # Medium: name | dir | git | time
    PARTS="${SEG_NAME} | ${SEG_DIR}"
    [ -n "$GIT_INFO" ] && PARTS="${PARTS} | ${GIT_INFO}"
    echo -e "${PARTS} | ${SEG_TIME}"
else
    # Wide: name | dir | git | ratings | algo | time
    PARTS="${SEG_NAME} | ${SEG_DIR}"
    [ -n "$GIT_INFO" ] && PARTS="${PARTS} | ${GIT_INFO}"
    [ -n "$RATINGS_INFO" ] && PARTS="${PARTS} | ${RATINGS_INFO}"
    [ -n "$ALGO_INFO" ] && PARTS="${PARTS} | ${ALGO_INFO}"
    echo -e "${PARTS} | ${SEG_TIME}"
fi
