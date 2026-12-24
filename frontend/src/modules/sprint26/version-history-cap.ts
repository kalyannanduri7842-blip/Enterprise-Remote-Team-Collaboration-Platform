export interface VersionHistoryCapRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface VersionHistoryCapVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'revisions';
}

/**
 * Preserves >=30 immutable snapshot revisions on workspaces.
 */
export function checkVersionHistoryCap(req: VersionHistoryCapRequest): VersionHistoryCapVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid version_history_cap_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 30 && adjustedValue <= 500,
    remainingBuffer: Number((500 - adjustedValue).toFixed(2)),
    unit: 'revisions',
  };
}
