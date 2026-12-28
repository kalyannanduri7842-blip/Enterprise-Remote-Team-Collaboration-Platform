export interface SnapshotGcMbParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SnapshotGcMbReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'MB';
}

/**
 * Keeps collaborative canvas document loads instant.
 */
export function verifySnapshotGcMb(params: SnapshotGcMbParams): SnapshotGcMbReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid snapshot_gc_mb_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0.1 && normalizedValue <= 12,
    ceilingMargin: Number((12 - normalizedValue).toFixed(2)),
    unit: 'MB',
  };
}
