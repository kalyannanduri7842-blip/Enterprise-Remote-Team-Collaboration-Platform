export interface ActionItemClosureRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface ActionItemClosureVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'pct';
}

/**
 * Measures committed retro improvements shipped next sprint.
 */
export function checkActionItemClosure(req: ActionItemClosureRequest): ActionItemClosureVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid action_item_closure_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 75 && adjustedValue <= 100,
    remainingBuffer: Number((100 - adjustedValue).toFixed(2)),
    unit: 'pct',
  };
}
