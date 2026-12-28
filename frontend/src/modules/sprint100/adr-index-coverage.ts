export interface AdrIndexCoverageParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface AdrIndexCoverageReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct';
}

/**
 * Preserves asynchronous institutional engineering memory.
 */
export function verifyAdrIndexCoverage(params: AdrIndexCoverageParams): AdrIndexCoverageReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid adr_index_coverage_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 90 && normalizedValue <= 100,
    ceilingMargin: Number((100 - normalizedValue).toFixed(2)),
    unit: 'pct',
  };
}
