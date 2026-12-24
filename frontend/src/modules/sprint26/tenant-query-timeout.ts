export interface TenantQueryTimeoutRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface TenantQueryTimeoutVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ms';
}

/**
 * Prevents runaway full-table report locks above 2000ms.
 */
export function checkTenantQueryTimeout(req: TenantQueryTimeoutRequest): TenantQueryTimeoutVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid tenant_query_timeout_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 5 && adjustedValue <= 2000,
    remainingBuffer: Number((2000 - adjustedValue).toFixed(2)),
    unit: 'ms',
  };
}
