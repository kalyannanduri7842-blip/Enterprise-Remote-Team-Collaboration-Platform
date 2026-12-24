export interface CanvasObjectCapRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface CanvasObjectCapVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'nodes';
}

/**
 * Keeps WebGL canvas board frames responsive under 2k nodes.
 */
export function checkCanvasObjectCap(req: CanvasObjectCapRequest): CanvasObjectCapVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid canvas_object_cap_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 2000,
    remainingBuffer: Number((2000 - adjustedValue).toFixed(2)),
    unit: 'nodes',
  };
}
