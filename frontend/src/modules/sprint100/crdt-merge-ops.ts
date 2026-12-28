export interface CrdtMergeOpsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CrdtMergeOpsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ops_sec';
}

/**
 * Validates WebSocket operational-transform scale.
 */
export function verifyCrdtMergeOps(params: CrdtMergeOpsParams): CrdtMergeOpsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid crdt_merge_ops_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 10 && normalizedValue <= 500,
    ceilingMargin: Number((500 - normalizedValue).toFixed(2)),
    unit: 'ops_sec',
  };
}
