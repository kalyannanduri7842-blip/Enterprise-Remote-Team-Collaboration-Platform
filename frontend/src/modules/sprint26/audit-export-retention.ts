export interface AuditExportRetentionRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface AuditExportRetentionVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'days';
}

/**
 * Enforces >=365-day immutable org activity logs.
 */
export function checkAuditExportRetention(req: AuditExportRetentionRequest): AuditExportRetentionVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid audit_export_retention_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 365 && adjustedValue <= 2555,
    remainingBuffer: Number((2555 - adjustedValue).toFixed(2)),
    unit: 'days',
  };
}
