export interface VelocityCvBandRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface VelocityCvBandVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct_cv';
}

/**
 * Measures predictability band across recent agile sprints.
 */
export function checkVelocityCvBand(req: VelocityCvBandRequest): VelocityCvBandVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid velocity_cv_band_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 18,
    remainingBuffer: Number((18 - adjustedValue).toFixed(2)),
    unit: 'pct_cv',
  };
}
