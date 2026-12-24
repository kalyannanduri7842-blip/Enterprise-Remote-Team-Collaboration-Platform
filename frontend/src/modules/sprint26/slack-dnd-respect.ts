export interface SlackDndRespectRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface SlackDndRespectVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct';
}

/**
 * Tracks percentage of urgent overrides justified cleanly.
 */
export function checkSlackDndRespect(req: SlackDndRespectRequest): SlackDndRespectVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid slack_dnd_respect_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 90 && adjustedValue <= 100,
    remainingBuffer: Number((100 - adjustedValue).toFixed(2)),
    unit: 'pct',
  };
}
