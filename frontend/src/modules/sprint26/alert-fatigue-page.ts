export interface AlertFatiguePageRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface AlertFatiguePageVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pages_wk';
}

/**
 * Guards SRE sustainability under 6 off-hours pages/wk.
 */
export function checkAlertFatiguePage(req: AlertFatiguePageRequest): AlertFatiguePageVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid alert_fatigue_page_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 0 && adjustedValue <= 6,
    remainingBuffer: Number((6 - adjustedValue).toFixed(2)),
    unit: 'pages_wk',
  };
}
