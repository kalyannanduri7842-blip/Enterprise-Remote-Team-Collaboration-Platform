export interface SsoSessionIdleRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface SsoSessionIdleVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'minutes';
}

/**
 * Locks inactive tenant consoles within 60 minutes.
 */
export function checkSsoSessionIdle(req: SsoSessionIdleRequest): SsoSessionIdleVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid sso_session_idle_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 15 && adjustedValue <= 60,
    remainingBuffer: Number((60 - adjustedValue).toFixed(2)),
    unit: 'minutes',
  };
}
