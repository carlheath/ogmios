#!/usr/bin/env bash
# Ogmios v3 installer
# Usage:
#   ./install.sh           # interactive install
#   ./install.sh --doctor  # verify existing install
#   ./install.sh --help    # show help
#
# Idempotent: safe to re-run.
# Backs up existing ~/.claude before any destructive action.

set -euo pipefail

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="$HOME/.claude"
BACKUP="$HOME/.claude.backup-$(date +%Y%m%d-%H%M%S)"
MODE="install"

# Parse args
for arg in "$@"; do
  case "$arg" in
    --doctor) MODE="doctor" ;;
    --help|-h)
      cat <<EOF
Ogmios v3 installer

Usage:
  ./install.sh           Install or update Ogmios in ~/.claude
  ./install.sh --doctor  Verify existing installation, no changes
  ./install.sh --help    Show this help

The installer is idempotent. Existing ~/.claude is backed up before any change.
USER memory (memory/USER/*) is never overwritten if it already exists.
EOF
      exit 0
      ;;
    *) echo -e "${RED}Unknown argument: $arg${NC}"; exit 1 ;;
  esac
done

echo -e "${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                  Ogmios v3 installer                         ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}"

# ============================================================
# 1. PREFLIGHT
# ============================================================
echo -e "\n${GREEN}[1/6]${NC} Preflight check..."

# Check OS
case "$(uname -s)" in
  Darwin|Linux) echo "  OS: $(uname -s) ✓" ;;
  *) echo -e "${RED}  ERROR: only macOS and Linux supported.${NC}"; exit 1 ;;
esac

# Check Claude Code CLI
if ! command -v claude >/dev/null 2>&1; then
  echo -e "${YELLOW}  WARN: 'claude' CLI not found in PATH.${NC}"
  echo "  Install Claude Code: https://docs.anthropic.com/en/docs/claude-code"
  echo -n "  Continue anyway? [y/N] "
  read -r ans
  [[ "$ans" =~ ^[Yy]$ ]] || exit 1
else
  echo "  Claude Code: $(claude --version 2>&1 | head -1) ✓"
fi

# Check bun
if ! command -v bun >/dev/null 2>&1; then
  echo -e "${YELLOW}  bun not installed.${NC}"
  echo -n "  Install bun? [Y/n] "
  read -r ans
  if [[ ! "$ans" =~ ^[Nn]$ ]]; then
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
  fi
else
  echo "  bun: $(bun --version) ✓"
fi

# Check git
command -v git >/dev/null 2>&1 || { echo -e "${RED}  ERROR: git required.${NC}"; exit 1; }

# ============================================================
# 2. DOCTOR MODE — verify only
# ============================================================
if [[ "$MODE" == "doctor" ]]; then
  echo -e "\n${GREEN}[2/2]${NC} Doctor mode: verifying $TARGET..."
  if [[ ! -d "$TARGET" ]]; then
    echo -e "${RED}  ✗ $TARGET does not exist${NC}"; exit 1
  fi
  for d in skills agents hooks scripts system rules memory; do
    if [[ -d "$TARGET/$d" ]]; then
      echo "  ✓ $d/"
    else
      echo -e "${YELLOW}  ⚠ $d/ missing${NC}"
    fi
  done
  for f in CLAUDE.md settings.json system/Algorithm.md; do
    if [[ -f "$TARGET/$f" ]]; then
      echo "  ✓ $f"
    else
      echo -e "${YELLOW}  ⚠ $f missing${NC}"
    fi
  done
  if [[ -f "$TARGET/hooks/package.json" ]]; then
    if [[ -d "$TARGET/hooks/node_modules" ]]; then
      echo "  ✓ hooks/node_modules"
    else
      echo -e "${YELLOW}  ⚠ hooks/node_modules missing — run: cd ~/.claude/hooks && bun install${NC}"
    fi
  fi
  echo -e "\n${GREEN}Doctor check complete.${NC}"
  exit 0
fi

# ============================================================
# 3. BACKUP
# ============================================================
echo -e "\n${GREEN}[2/6]${NC} Backup existing config..."

if [[ -d "$TARGET" ]]; then
  echo "  Existing $TARGET found."
  echo "  Backing up to $BACKUP"
  cp -r "$TARGET" "$BACKUP"
  echo -e "${GREEN}  ✓ backup saved${NC}"
else
  echo "  No existing $TARGET — fresh install"
  mkdir -p "$TARGET"
fi

# ============================================================
# 4. SELECTIVE COPY
# ============================================================
echo -e "\n${GREEN}[3/6]${NC} Copying files (preserving USER memory)..."

# Copy structural directories, but DO NOT overwrite memory/USER if it exists
for d in skills agents hooks scripts system rules; do
  if [[ -d "$SCRIPT_DIR/.claude/$d" ]]; then
    rm -rf "$TARGET/$d.new" 2>/dev/null || true
    cp -r "$SCRIPT_DIR/.claude/$d" "$TARGET/$d.new"
    if [[ -d "$TARGET/$d" ]]; then
      mv "$TARGET/$d" "$TARGET/$d.old-$(date +%H%M%S)"
    fi
    mv "$TARGET/$d.new" "$TARGET/$d"
    echo "  ✓ $d/"
  fi
done

# Memory: only copy SYSTEM, INDEX.md, .gitkeeps. Preserve USER/, WORK/, learnings/, KNOWLEDGE/.
mkdir -p "$TARGET/memory/USER/TELOS" "$TARGET/memory/WORK" "$TARGET/memory/learnings" "$TARGET/memory/KNOWLEDGE"
cp -r "$SCRIPT_DIR/.claude/memory/SYSTEM" "$TARGET/memory/SYSTEM"
[[ -f "$SCRIPT_DIR/.claude/memory/INDEX.md" ]] && cp "$SCRIPT_DIR/.claude/memory/INDEX.md" "$TARGET/memory/INDEX.md"

# Copy templates if no real file exists
for tmpl in "$SCRIPT_DIR/.claude/memory/USER"/*.md.template "$SCRIPT_DIR/.claude/memory/USER/TELOS"/*.md.template; do
  [[ -f "$tmpl" ]] || continue
  rel="${tmpl#$SCRIPT_DIR/.claude/memory/USER/}"
  dest="$TARGET/memory/USER/${rel%.template}"
  if [[ ! -f "$dest" ]]; then
    cp "$tmpl" "$dest"
    echo "  ✓ memory/USER/${rel%.template} (from template)"
  fi
done

# Top-level config files
cp "$SCRIPT_DIR/.claude/CLAUDE.md" "$TARGET/CLAUDE.md.new"
if [[ ! -f "$TARGET/CLAUDE.md" ]] || diff -q "$TARGET/CLAUDE.md" "$TARGET/CLAUDE.md.new" >/dev/null 2>&1; then
  mv "$TARGET/CLAUDE.md.new" "$TARGET/CLAUDE.md"
else
  echo -e "${YELLOW}  CLAUDE.md exists with custom content. New version saved as CLAUDE.md.new${NC}"
fi

cp "$SCRIPT_DIR/.claude/settings.json" "$TARGET/settings.json.new"
if [[ ! -f "$TARGET/settings.json" ]]; then
  mv "$TARGET/settings.json.new" "$TARGET/settings.json"
else
  echo -e "${YELLOW}  settings.json exists. New version saved as settings.json.new${NC}"
fi

[[ -f "$SCRIPT_DIR/.claude/statusline-command.sh" ]] && cp "$SCRIPT_DIR/.claude/statusline-command.sh" "$TARGET/statusline-command.sh"
[[ -f "$SCRIPT_DIR/.claude/semantic-triggers.json" ]] && cp "$SCRIPT_DIR/.claude/semantic-triggers.json" "$TARGET/semantic-triggers.json"

# Make scripts executable
find "$TARGET/scripts" -type f \( -name "*.sh" -o ! -name "*.*" \) -exec chmod +x {} \;
find "$TARGET/hooks" -type f -name "*.ts" -exec chmod +x {} \;

echo -e "${GREEN}  ✓ files copied${NC}"

# ============================================================
# 5. BUN INSTALL
# ============================================================
echo -e "\n${GREEN}[4/6]${NC} Installing hook dependencies..."

if [[ -f "$TARGET/hooks/package.json" ]]; then
  cd "$TARGET/hooks"
  bun install
  echo -e "${GREEN}  ✓ hook dependencies installed${NC}"
fi

# ============================================================
# 6. BOOTSTRAP
# ============================================================
echo -e "\n${GREEN}[5/6]${NC} Bootstrap (placeholder substitution)..."

if [[ -f "$SCRIPT_DIR/bootstrap.ts" ]]; then
  cd "$SCRIPT_DIR"
  bun bootstrap.ts
else
  echo -e "${YELLOW}  bootstrap.ts not found — skipping placeholder substitution.${NC}"
  echo "  You can manually edit ~/.claude/CLAUDE.md and ~/.claude/memory/USER/*.md"
fi

# ============================================================
# 7. VERIFY
# ============================================================
echo -e "\n${GREEN}[6/6]${NC} Verification..."

"$TARGET/scripts/ogmios-health-check.ts" 2>/dev/null || echo "  (health check not available — that's OK)"

echo -e "\n${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    Install complete!                         ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo
echo "Next steps:"
echo "  1. Customise ~/.claude/memory/USER/*.md (your voice, stack, identity)"
echo "  2. Configure ~/.claude/.env with API keys (if using cross-vendor agents)"
echo "  3. Start a Claude Code session: claude"
echo "  4. Read the docs: $SCRIPT_DIR/docs/getting-started.md"
echo
[[ -d "$BACKUP" ]] && echo "Backup at: $BACKUP"
