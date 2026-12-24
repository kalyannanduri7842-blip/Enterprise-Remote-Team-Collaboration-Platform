export interface ReviewLoadBalanceRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface ReviewLoadBalanceVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'open_prs';
}

/**
 * Prevents single staff engineer review bottlenecks.
 */
export function checkReviewLoadBalance(req: ReviewLoadBalanceRequest): ReviewLoadBalanceVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid review_load_balance_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 6,
    remainingBuffer: Number((6 - adjustedValue).toFixed(2)),
    unit: 'open_prs',
  };
}
