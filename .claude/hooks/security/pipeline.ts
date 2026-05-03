/**
 * security/pipeline.ts — InspectorPipeline orchestration
 *
 * Port av Miessler PAI v5.0.0 hooks/security/pipeline.ts. Carl-version.
 *
 * Orkestrerar en kedja av Inspector-instanser i priority-ordning.
 * Short-circuits vid deny. Aggregerar require_approval. Allow returneras
 * bara om alla inspectors passerar.
 *
 * Inspirerat av Goose's ToolInspectionManager-pattern.
 */

import type {
  Inspector,
  InspectionContext,
  InspectionResult,
} from './types';
import { ALLOW } from './types';
import { logSecurityEvent, truncateTarget } from './logger';

export class InspectorPipeline {
  private inspectors: Inspector[];

  constructor(inspectors: Inspector[]) {
    // Sortera fallande priority (högsta först)
    this.inspectors = [...inspectors].sort((a, b) => b.priority - a.priority);
  }

  async run(ctx: InspectionContext): Promise<InspectionResult> {
    let pendingApproval: InspectionResult | null = null;

    for (const inspector of this.inspectors) {
      let result: InspectionResult;

      try {
        result = await Promise.resolve(inspector.inspect(ctx));
      } catch (err) {
        // Inspector errors are logged but do not stop the pipeline
        const target = truncateTarget(this.extractTarget(ctx));
        logSecurityEvent({
          timestamp: new Date().toISOString(),
          sessionId: ctx.sessionId,
          eventType: 'alert',
          inspector: inspector.name,
          tool: ctx.toolName,
          target,
          reason: `Inspector error: ${err}`,
          actionTaken: 'Skipped inspector, continued pipeline',
        });
        continue;
      }

      result.inspector = inspector.name;

      switch (result.action) {
        case 'deny':
          // Short-circuit: omedelbart blocker
          logSecurityEvent({
            timestamp: new Date().toISOString(),
            sessionId: ctx.sessionId,
            eventType: 'block',
            inspector: inspector.name,
            tool: ctx.toolName,
            target: truncateTarget(this.extractTarget(ctx)),
            reason: result.reason,
            findingId: result.findingId,
            actionTaken: 'Hard block — exit 2',
          });
          return result;

        case 'warn':
          // Warn: logga men fortsätt pipelinen
          logSecurityEvent({
            timestamp: new Date().toISOString(),
            sessionId: ctx.sessionId,
            eventType: 'warn',
            inspector: inspector.name,
            tool: ctx.toolName,
            target: truncateTarget(this.extractTarget(ctx)),
            reason: result.reason,
            findingId: result.findingId,
            actionTaken: 'Warned, continued pipeline',
          });
          break;

        case 'require_approval':
          // Aggregeras — den högsta-priority-inspector får pending
          if (!pendingApproval) {
            pendingApproval = result;
          }
          break;

        case 'allow':
          // Pass-through, fortsätt
          break;
      }
    }

    // Alla inspectors klara
    if (pendingApproval) return pendingApproval;
    return ALLOW;
  }

  private extractTarget(ctx: InspectionContext): unknown {
    if (typeof ctx.toolInput === 'string') return ctx.toolInput;
    if (ctx.toolInput && typeof ctx.toolInput === 'object') {
      // Vanliga fält: command (Bash), file_path (Write/Edit), pattern (Grep)
      const obj = ctx.toolInput as Record<string, unknown>;
      return (
        obj.command ||
        obj.file_path ||
        obj.pattern ||
        JSON.stringify(obj).slice(0, 200)
      );
    }
    return '';
  }
}
