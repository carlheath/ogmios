#!/bin/bash
# depersonalize-check.sh - Validates that no personal data exists before GitHub push
# Usage: ./depersonalize-check.sh [directory]
# Default directory: .claude/

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Source sensitive config (voice IDs, contact names)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -f "$SCRIPT_DIR/depersonalize-config.sh" ]; then
    source "$SCRIPT_DIR/depersonalize-config.sh"
else
    echo "ERROR: depersonalize-config.sh not found. Cannot run checks." >&2
    exit 1
fi

# Target directory with path validation
TARGET_DIR="${1:-.claude/}"
RESOLVED_DIR=$(cd "$TARGET_DIR" 2>/dev/null && pwd)
if [ -z "$RESOLVED_DIR" ] || [[ "$RESOLVED_DIR" != "$HOME"* ]]; then
    echo "ERROR: TARGET_DIR must resolve to a path under \$HOME" >&2
    exit 1
fi

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║          OGMIOS DEPERSONALIZATION VALIDATOR                  ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  Target: $TARGET_DIR"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

ERRORS=0
WARNINGS=0

check_term() {
    local term="$1"
    local category="$2"
    local is_warning="${3:-false}"

    count=$(grep -ri "$term" "$TARGET_DIR" 2>/dev/null | grep -v "README\|CONTRIBUTING\|LICENSE\|\.git" | wc -l | tr -d ' ')

    if [ "$count" -gt 0 ]; then
        if [ "$is_warning" = "true" ]; then
            echo -e "${YELLOW}⚠️  WARNING:${NC} '$term' found $count times ($category)"
            WARNINGS=$((WARNINGS+1))
        else
            echo -e "${RED}❌ FAIL:${NC} '$term' found $count times ($category)"
            grep -ri "$term" "$TARGET_DIR" 2>/dev/null | grep -v "README\|CONTRIBUTING\|LICENSE\|\.git" | head -3
            ERRORS=$((ERRORS+1))
        fi
        return 1
    fi
    return 0
}

check_regex() {
    local pattern="$1"
    local category="$2"
    local exclude="${3:-}"

    if [ -n "$exclude" ]; then
        count=$(grep -riE "$pattern" "$TARGET_DIR" 2>/dev/null | grep -v "$exclude" | wc -l | tr -d ' ')
    else
        count=$(grep -riE "$pattern" "$TARGET_DIR" 2>/dev/null | wc -l | tr -d ' ')
    fi

    if [ "$count" -gt 0 ]; then
        echo -e "${RED}❌ FAIL:${NC} Pattern '$pattern' found $count times ($category)"
        if [ -n "$exclude" ]; then
            grep -riE "$pattern" "$TARGET_DIR" 2>/dev/null | grep -v "$exclude" | head -3
        else
            grep -riE "$pattern" "$TARGET_DIR" 2>/dev/null | head -3
        fi
        ERRORS=$((ERRORS+1))
        return 1
    fi
    return 0
}

# ═══════════════════════════════════════════════════════════════
# 1. NAMES AND IDENTITY
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[1/10]${NC} Checking names and identity..."

for term in "${PRINCIPAL_TERMS[@]}"; do
    check_term "$term" "name/identity"
done

# Ogmios is OK in README/docs, but not in skills/agents
ogmios_in_code=$(grep -ri "ogmios" "$TARGET_DIR" 2>/dev/null | grep -v "README\|CONTRIBUTING\|LICENSE\|\.git\|documentation" | wc -l | tr -d ' ')
if [ "$ogmios_in_code" -gt 0 ]; then
    echo -e "${RED}❌ FAIL:${NC} 'Ogmios' found in code files (should only be in README)"
    grep -ri "ogmios" "$TARGET_DIR" 2>/dev/null | grep -v "README\|CONTRIBUTING\|LICENSE\|\.git\|documentation" | head -3
    ERRORS=$((ERRORS+1))
fi

echo -e "${GREEN}✓${NC} Names and identity check complete"

# ═══════════════════════════════════════════════════════════════
# 2. EMAIL ADDRESSES
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[2/10]${NC} Checking email addresses..."

# Find all emails, exclude safe ones
EMAILS=$(grep -rioE "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}" "$TARGET_DIR" 2>/dev/null | \
         grep -v "example\.com\|placeholder\|template\|noreply\|anthropic\.com\|\.git" | wc -l | tr -d ' ')

if [ "$EMAILS" -gt 0 ]; then
    echo -e "${RED}❌ FAIL:${NC} $EMAILS real email addresses found"
    grep -rioE "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}" "$TARGET_DIR" 2>/dev/null | \
        grep -v "example\.com\|placeholder\|template\|noreply\|anthropic\.com\|\.git" | head -5
    ERRORS=$((ERRORS+1))
else
    echo -e "${GREEN}✓${NC} No real email addresses found"
fi

# ═══════════════════════════════════════════════════════════════
# 3. EMPLOYERS AND ORGANIZATIONS
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[3/10]${NC} Checking employers and organizations..."

# Use word boundaries for RISE to avoid false positives (enterprise, Autentisering)
RISE_COUNT=$(grep -riw "RISE" "$TARGET_DIR" 2>/dev/null | grep -v "\.git" | wc -l | tr -d ' ')
if [ "$RISE_COUNT" -gt 0 ]; then
    echo -e "${RED}❌ FAIL:${NC} 'RISE' (word) found $RISE_COUNT times (employer/org)"
    grep -riw "RISE" "$TARGET_DIR" 2>/dev/null | grep -v "\.git" | head -3
    ERRORS=$((ERRORS+1))
fi

# Check for actual domain/email patterns, not substrings
for term in "${EMPLOYER_DOMAINS[@]}"; do
    check_term "$term" "employer/org"
done

# Check for gu.se as domain (email or URL), not substring
GU_COUNT=$(grep -riE "@gu\.se|://.*gu\.se" "$TARGET_DIR" 2>/dev/null | grep -v "\.git" | wc -l | tr -d ' ')
if [ "$GU_COUNT" -gt 0 ]; then
    echo -e "${RED}❌ FAIL:${NC} 'gu.se' domain found $GU_COUNT times (employer/org)"
    grep -riE "@gu\.se|://.*gu\.se" "$TARGET_DIR" 2>/dev/null | grep -v "\.git" | head -3
    ERRORS=$((ERRORS+1))
fi

echo -e "${GREEN}✓${NC} Employers and organizations check complete"

# ═══════════════════════════════════════════════════════════════
# 4. PERSONAL PROJECTS AND DOMAINS
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[4/10]${NC} Checking personal projects and domains..."

for term in "${PERSONAL_PROJECTS[@]}"; do
    check_term "$term" "personal project/domain"
done

echo -e "${GREEN}✓${NC} Personal projects check complete"

# ═══════════════════════════════════════════════════════════════
# 5. VOICE IDs (ElevenLabs)
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[5/10]${NC} Checking voice IDs..."

for vid in "${VOICE_IDS[@]}"; do
    check_term "$vid" "voice ID"
done

echo -e "${GREEN}✓${NC} Voice IDs check complete"

# ═══════════════════════════════════════════════════════════════
# 6. SOCIAL MEDIA URLs
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[6/10]${NC} Checking social media URLs..."

check_regex "linkedin\.com/in/carl" "social media"
check_regex "bsky\.app/profile/carl" "social media"
check_regex "youtube\.com/@${YOUTUBE_HANDLE:-PLACEHOLDER}" "social media"
check_regex "mastodon.*@carl" "social media"

echo -e "${GREEN}✓${NC} Social media check complete"

# ═══════════════════════════════════════════════════════════════
# 7. SWEDISH PUBLICATIONS (warning only if debatt skill excluded)
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[7/10]${NC} Checking Swedish publications..."

for term in "DN Debatt" "SvD Opinion" "Aftonbladet Debatt"; do
    check_term "$term" "Swedish publication" "true"
done

echo -e "${GREEN}✓${NC} Swedish publications check complete"

# ═══════════════════════════════════════════════════════════════
# 8. API KEYS AND TOKENS
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[8/10]${NC} Checking API keys and tokens..."

check_regex "sk-[a-zA-Z0-9]{20,}" "API key" "example\|template\|placeholder"
check_regex "api[_-]?key\s*[:=]\s*['\"][^'\"]{10,}" "API key" "example\|template\|placeholder\|PLACEHOLDER\|your_\|your-\|<your"
check_regex "token\s*[:=]\s*['\"][^'\"]{20,}" "token" "example\|template\|placeholder"

echo -e "${GREEN}✓${NC} API keys check complete"

# ═══════════════════════════════════════════════════════════════
# 9. KNOWN CONTACT NAMES
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[9/10]${NC} Checking known contact names..."

for name in "${CONTACT_NAMES[@]}"; do
    check_term "$name" "contact name"
done

echo -e "${GREEN}✓${NC} Contact names check complete"

# ═══════════════════════════════════════════════════════════════
# 10. BACKUP FILES
# ═══════════════════════════════════════════════════════════════
echo -e "\n${GREEN}[10/10]${NC} Checking for backup files..."

BACKUPS=$(find "$TARGET_DIR" \( -name "*.backup*" -o -name "*.bak" -o -name "*~" \) 2>/dev/null | wc -l | tr -d ' ')
if [ "$BACKUPS" -gt 0 ]; then
    echo -e "${RED}❌ FAIL:${NC} $BACKUPS backup files found (may contain old personal data)"
    find "$TARGET_DIR" \( -name "*.backup*" -o -name "*.bak" -o -name "*~" \) 2>/dev/null | head -5
    ERRORS=$((ERRORS+1))
else
    echo -e "${GREEN}✓${NC} No backup files found"
fi

# ═══════════════════════════════════════════════════════════════
# FINAL RESULT
# ═══════════════════════════════════════════════════════════════
echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                        RESULT                                ║"
echo "╠══════════════════════════════════════════════════════════════╣"

if [ $ERRORS -gt 0 ]; then
    echo -e "║  ${RED}❌ FAILED${NC}: $ERRORS critical issues found                         "
    echo "║  ⚠️  DO NOT COMMIT until all issues are resolved            ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    exit 1
elif [ $WARNINGS -gt 0 ]; then
    echo -e "║  ${YELLOW}⚠️  PASSED WITH WARNINGS${NC}: $WARNINGS warnings                    "
    echo "║  Review warnings before committing                          ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    exit 0
else
    echo -e "║  ${GREEN}✅ PASSED${NC}: No personal data detected                        "
    echo "║  Safe to commit and push                                    ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    exit 0
fi
