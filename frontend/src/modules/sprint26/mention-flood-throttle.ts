export interface MentionFloodThrottleRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface MentionFloodThrottleVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'blasts_wk';
}

/**
 * Prevents noisy workspace-wide broadcast fatigue.
 */
export function checkMentionFloodThrottle(req: MentionFloodThrottleRequest): MentionFloodThrottleVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid mention_flood_throttle_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 5,
    remainingBuffer: Number((5 - adjustedValue).toFixed(2)),
    unit: 'blasts_wk',
  };
}
