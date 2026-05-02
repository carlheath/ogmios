---
name: createcli
description: |
  Skapa CLI-verktyg snabbt: bash/TypeScript/Python-script i ~/.claude/scripts/
  med rätt shebang, exec-bit, argparse-pattern, --help, dry-run-default
  vid destruktiva ops. Convention: bun för TS, uv för Python.

  [VAD] Bygg-skill för personlig script-yta. Output: fungerande
  CLI med konsekvent --help, --dry-run, --verbose-flaggor. Logging till
  ~/.claude/logs/[scriptname].jsonl när relevant.

  [NÄR] Use when: skapa CLI, build script, "behöver ett verktyg som",
  "ett kommando för att", create cli, command-line tool, kort utility.
  INTE för: större app (use engineering), one-off-bash (skriv inline).

  [SPRÅK] Kod alltid engelska. Help-text och kommentarer kan vara svenska
  if preferred.
argument-hint: "[verktygets uppgift]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep
---

# CreateCLI

**Roll:** Snabb CLI-tillverkning för ~/.claude/scripts/.

## Stack-val

| Uppgift | Stack | Skäl |
|---------|-------|------|
| Filer, glob, regex, JSON-piping | bash | snabbast om < 50 rader |
| Något komplext, types, JSON-handling | TypeScript (bun) | default |
| Data-tunga operationer, ML-bibliotek | Python (uv) | bibliotek |

## Anatomi (TypeScript-default)

```typescript
#!/usr/bin/env bun
/**
 * [scriptname] — [kort beskrivning]
 *
 * Användning: [scriptname] [args] [flags]
 *
 * Skapad: 2026-MM-DD via createcli-skill
 */

import { parseArgs } from 'util';

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    'dry-run': { type: 'boolean', default: true },  // destruktiva: default ON
    'verbose': { type: 'boolean', short: 'v' },
    'help': { type: 'boolean', short: 'h' },
  },
  allowPositionals: true,
});

if (values.help) {
  console.log(`[scriptname] — [beskrivning]

Användning:
  [scriptname] [args]

Flags:
  --dry-run     Visa vad som skulle göras utan att göra det (default: ON för destruktivt)
  --verbose     Mer detaljerad output
  --help        Denna text
`);
  process.exit(0);
}

// ... kärnlogik
```

## Anatomi (bash)

```bash
#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<EOF
[scriptname] — [beskrivning]

Användning: [scriptname] [args]

Flags:
  -n, --dry-run    Visa vad som skulle göras
  -v, --verbose    Mer detaljerad output
  -h, --help       Denna text
EOF
}

DRY_RUN=true  # destruktiva default
while [[ $# -gt 0 ]]; do
  case "$1" in
    -n|--dry-run) DRY_RUN=true; shift ;;
    --no-dry-run) DRY_RUN=false; shift ;;
    -v|--verbose) VERBOSE=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) ARGS+=("$1"); shift ;;
  esac
done

# kärnlogik
```

## Rules

1. **Destruktivt = dry-run-default ON.** Måste explicit `--no-dry-run` för att exekvera.
2. **Logga till `~/.claude/logs/[scriptname].jsonl`** för audit-trail när relevant (file-modifierande, network-fetching, API-calls).
3. **`chmod +x`** efter Write — exec-bit måste vara satt.
4. **`--help` är obligatorisk** — visa även när inga args.
5. **Aldrig hårdkoda credentials** — läs från `~/.claude/.env`.
6. **Output i markdown** om scriptet producerar text-rapport (inte tabular).

## Workflow

```
1. The user describes: "behöver ett script som [X]"
2. Välj stack (bash/TS/Python) baserat på tabell ovan
3. Skapa anatomy-template
4. Implementera kärnlogik
5. chmod +x ~/.claude/scripts/[scriptname]
6. Testa: ./scripts/[scriptname] --help
7. Testa: ./scripts/[scriptname] --dry-run [args]
8. Report to user: vad scriptet gör + exempel
```

## Versionshistorik

- 2026-05-01: Initial skill, PAI 5.0-uppgradering Sektion 7C.C3.
