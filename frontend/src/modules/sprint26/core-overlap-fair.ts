export interface CoreOverlapFairRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface CoreOverlapFairVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct_offhrs';
}

/**
 * Tracks out-of-hours inconvenience distribution across zones.
 */
export function checkCoreOverlapFair(req: CoreOverlapFairRequest): CoreOverlapFairVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid core_overlap_fair_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 20,
    remainingBuffer: Number((20 - adjustedValue).toFixed(2)),
    unit: 'pct_offhrs',
  };
}
