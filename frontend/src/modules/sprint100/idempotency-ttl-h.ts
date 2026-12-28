export interface IdempotencyTtlHParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface IdempotencyTtlHReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'hours';
}

/**
 * Eliminates duplicate Jira/Linear ticket creation.
 */
export function verifyIdempotencyTtlH(params: IdempotencyTtlHParams): IdempotencyTtlHReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid idempotency_ttl_h_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 12 && normalizedValue <= 48,
    ceilingMargin: Number((48 - normalizedValue).toFixed(2)),
    unit: 'hours',
  };
}
