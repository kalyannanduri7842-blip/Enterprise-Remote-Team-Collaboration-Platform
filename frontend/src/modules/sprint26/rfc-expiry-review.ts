export interface RfcExpiryReviewRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface RfcExpiryReviewVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'days_old';
}

/**
 * Flags engineering playbooks unreviewed past 90 days.
 */
export function checkRfcExpiryReview(req: RfcExpiryReviewRequest): RfcExpiryReviewVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid rfc_expiry_review_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 90,
    remainingBuffer: Number((90 - adjustedValue).toFixed(2)),
    unit: 'days_old',
  };
}
