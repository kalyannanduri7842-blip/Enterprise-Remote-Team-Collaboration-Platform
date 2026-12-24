export interface StompReconnectJitterRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface StompReconnectJitterVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ms_max';
}

/**
 * Prevents thundering-herd reconnect storms after deploy.
 */
export function checkStompReconnectJitter(req: StompReconnectJitterRequest): StompReconnectJitterVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid stomp_reconnect_jitter_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 100 && adjustedValue <= 5000,
    remainingBuffer: Number((5000 - adjustedValue).toFixed(2)),
    unit: 'ms_max',
  };
}
