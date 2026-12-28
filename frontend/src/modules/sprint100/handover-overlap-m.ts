export interface HandoverOverlapMParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface HandoverOverlapMReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Ensures crisp daily follow-the-sun shift context.
 */
export function verifyHandoverOverlapM(params: HandoverOverlapMParams): HandoverOverlapMReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid handover_overlap_m_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 90 && normalizedValue <= 480,
    ceilingMargin: Number((480 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
