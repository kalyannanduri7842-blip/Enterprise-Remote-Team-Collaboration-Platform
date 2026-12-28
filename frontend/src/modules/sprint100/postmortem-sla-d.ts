export interface PostmortemSlaDParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface PostmortemSlaDReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'days';
}

/**
 * Ensures timely systemic reliability learning.
 */
export function verifyPostmortemSlaD(params: PostmortemSlaDParams): PostmortemSlaDReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid postmortem_sla_d_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 5,
    ceilingMargin: Number((5 - normalizedValue).toFixed(2)),
    unit: 'days',
  };
}
