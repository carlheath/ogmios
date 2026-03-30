#!/bin/bash
# Depersonalization verification script
# Run before pushing to public repositories
# Usage: bash ~/.claude/scripts/depersonalize-check.sh [directory]

set -euo pipefail

DIR="${1:-.}"
ERRORS=0
WARNINGS=0

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m'

echo "=== Depersonalization Check ==="
echo "Scanning: $DIR"
echo ""

# Check 1: Personal names (customize these)
echo "--- Check 1: Personal names ---"
NAMES=("YourFirstName" "YourLastName")
for name in "${NAMES[@]}"; do
  found=$(grep -ri "$name" "$DIR" --include="*.md" --include="*.ts" --include="*.json" --include="*.sh" -l 2>/dev/null || true)
  if [ -n "$found" ]; then
    echo -e "${RED}FAIL: Found '$name' in:${NC}"
    echo "$found"
    ((ERRORS++))
  fi
done

# Check 2: Email addresses
echo "--- Check 2: Email addresses ---"
found=$(grep -rE '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}' "$DIR" --include="*.md" --include="*.ts" --include="*.json" -l 2>/dev/null || true)
if [ -n "$found" ]; then
  echo -e "${RED}FAIL: Found email addresses in:${NC}"
  echo "$found"
  ((ERRORS++))
fi

# Check 3: ElevenLabs Voice IDs (26-char alphanumeric)
echo "--- Check 3: Voice IDs ---"
found=$(grep -rE '[a-zA-Z0-9]{20,30}' "$DIR" --include="*.ts" --include="*.json" -l 2>/dev/null | head -5 || true)
if [ -n "$found" ]; then
  echo -e "${YELLOW}WARNING: Possible voice IDs found — verify manually:${NC}"
  echo "$found"
  ((WARNINGS++))
fi

# Check 4: API keys patterns
echo "--- Check 4: API keys ---"
found=$(grep -rE '(sk-|xai-|ghp_|gho_|Bearer )[a-zA-Z0-9]+' "$DIR" --include="*.md" --include="*.ts" --include="*.json" -l 2>/dev/null || true)
if [ -n "$found" ]; then
  echo -e "${RED}FAIL: Possible API keys in:${NC}"
  echo "$found"
  ((ERRORS++))
fi

# Check 5: Home directory paths
echo "--- Check 5: Hardcoded paths ---"
found=$(grep -rE '/Users/[a-zA-Z]+/' "$DIR" --include="*.md" --include="*.ts" --include="*.json" --include="*.sh" -l 2>/dev/null || true)
if [ -n "$found" ]; then
  echo -e "${RED}FAIL: Hardcoded home paths in:${NC}"
  echo "$found"
  ((ERRORS++))
fi

# Check 6: .env files
echo "--- Check 6: Environment files ---"
found=$(find "$DIR" -name ".env" -o -name ".env.*" 2>/dev/null || true)
if [ -n "$found" ]; then
  echo -e "${RED}FAIL: .env files found:${NC}"
  echo "$found"
  ((ERRORS++))
fi

# Check 7: Backup files
echo "--- Check 7: Backup files ---"
found=$(find "$DIR" -name "*.bak" -o -name "*.backup*" 2>/dev/null || true)
if [ -n "$found" ]; then
  echo -e "${YELLOW}WARNING: Backup files found:${NC}"
  echo "$found"
  ((WARNINGS++))
fi

# Summary
echo ""
echo "=== Results ==="
if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
  echo -e "${GREEN}PASS: No personal data detected${NC}"
elif [ $ERRORS -eq 0 ]; then
  echo -e "${YELLOW}PASS with warnings: $WARNINGS warning(s), verify manually${NC}"
else
  echo -e "${RED}FAIL: $ERRORS error(s), $WARNINGS warning(s)${NC}"
  echo "Fix all errors before pushing to public repository."
  exit 1
fi
