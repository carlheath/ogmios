# Contributing

Ogmios is shared as inspiration, not a maintained product. PRs are welcome but I cannot guarantee response times. Fork freely.

## Forking

This is the most common way to use Ogmios:

1. Fork the repo
2. Run `./install.sh` to set it up locally
3. Customise `~/.claude/memory/USER/*.md` with your own voice, stack, identity
4. Add or modify skills/agents/hooks for your domain
5. Use `./scripts/depersonalize-check.sh` if you want to publish your fork

## Submitting changes

If you have a change worth contributing back:

1. Fork the repository
2. Create a feature branch (`feat/your-change`)
3. Make focused, atomic changes
4. Update documentation if needed
5. Submit a pull request

### What's likely to be merged

- Bug fixes in hooks or scripts
- Documentation improvements
- New generic skills (broadly applicable, not personal)
- New cross-vendor agent integrations
- Improved depersonalisation patterns

### What's unlikely to be merged

- Personal customisations (those belong in your fork)
- Domain-specific OSINT methodologies for one country
- Voice profiles for specific writers
- Vault conventions that conflict with the canonical examples

## Code style

- Markdown files: GFM, no em-dashes, no in-text citations in flowing prose
- TypeScript hooks: Bun-compatible, no external dependencies beyond what's in `hooks/package.json`
- Bash scripts: shellcheck-clean, dry-run default for destructive operations
- Comments: only when WHY is non-obvious

## Testing

There's no formal test suite. The validation is:

1. `./install.sh --doctor` passes after install
2. `./scripts/ogmios-health-check.ts` reports green
3. A live Claude Code session loads without hook errors
4. Skills auto-discover correctly via semantic-router

## Questions

Open an issue. Mark with `[question]` prefix.

## Code of conduct

Be respectful. Disagreements about technical choices are fine; personal attacks are not.
