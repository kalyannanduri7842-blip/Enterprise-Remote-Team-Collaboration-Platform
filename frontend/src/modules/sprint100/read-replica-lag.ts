export interface ReadReplicaLagParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ReadReplicaLagReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ms';
}

/**
 * Keeps sprint charts fresh without primary load.
 */
export function verifyReadReplicaLag(params: ReadReplicaLagParams): ReadReplicaLagReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid read_replica_lag_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 250,
    ceilingMargin: Number((250 - normalizedValue).toFixed(2)),
    unit: 'ms',
  };
}
