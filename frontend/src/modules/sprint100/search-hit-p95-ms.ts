export interface SearchHitP95MsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SearchHitP95MsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ms';
}

/**
 * Ensures fast Cmd+K document retrieval.
 */
export function verifySearchHitP95Ms(params: SearchHitP95MsParams): SearchHitP95MsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid search_hit_p95_ms_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 5 && normalizedValue <= 180,
    ceilingMargin: Number((180 - normalizedValue).toFixed(2)),
    unit: 'ms',
  };
}
