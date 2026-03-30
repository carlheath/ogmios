# WORK/ — Active Task PRDs

Algorithm-mode tasks create PRD files here.

## Lifecycle

1. Algorithm OBSERVE phase creates `YYYYMMDD-HHMMSS_task-slug/PRD.md`
2. Each phase updates the PRD with progress, decisions, verification
3. Completed PRDs (phase: complete) are archived after 14 days
4. Summary logged to `completed-log.jsonl`

## Archival

Run `~/.claude/scripts/archive-completed-prds.ts` to archive old PRDs.
Or let it run automatically via a cron job.
