export interface ChannelArchivalTtlRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface ChannelArchivalTtlVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'idle_days';
}

/**
 * Identifies quiet channels past 45 inactive days.
 */
export function checkChannelArchivalTtl(req: ChannelArchivalTtlRequest): ChannelArchivalTtlVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid channel_archival_ttl_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 45,
    remainingBuffer: Number((45 - adjustedValue).toFixed(2)),
    unit: 'idle_days',
  };
}
