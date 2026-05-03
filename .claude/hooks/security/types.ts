/**
 * security/types.ts — Inspector pipeline-typer
 *
 * Port av Miesslers PAI v5.0.0 hooks/security/types.ts. Carl-version utan
 * CF KV. Defines contract for the Inspector architecture.
 */

export interface InspectionContext {
  sessionId: string;
  toolName: string;          // Bash | Write | Edit | MultiEdit | etc
  toolInput: Record<string, unknown> | string;
}

export type InspectionAction = 'allow' | 'deny' | 'warn' | 'require_approval';

export interface InspectionResult {
  action: InspectionAction;
  reason: string;             // Short description for logging + user feedback
  findingId?: string;         // Pattern-ID eller annan identifierare
  inspector?: string;         // Which inspector flagged (set by pipeline)
}

export interface Inspector {
  name: string;               // PatternInspector | EgressInspector | RulesInspector | osv
  priority: number;           // Högre = kör tidigare. PatternInspector default 100.
  inspect(ctx: InspectionContext): Promise<InspectionResult> | InspectionResult;
}

// ─── Helper-konstanter ───

export const ALLOW: InspectionResult = {
  action: 'allow',
  reason: '',
};
