export interface BugEscapeRateParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface BugEscapeRateReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'bugs';
}

/**
 * Tracks shift-left QA gating health per squad.
 */
export function verifyBugEscapeRate(params: BugEscapeRateParams): BugEscapeRateReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid bug_escape_rate_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 3,
    ceilingMargin: Number((3 - normalizedValue).toFixed(2)),
    unit: 'bugs',
  };
}
