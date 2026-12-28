export interface WeekendDeployCapParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface WeekendDeployCapReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_wknd';
}

/**
 * Encourages calm Mon-Thu automated releases.
 */
export function verifyWeekendDeployCap(params: WeekendDeployCapParams): WeekendDeployCapReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid weekend_deploy_cap_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 2,
    ceilingMargin: Number((2 - normalizedValue).toFixed(2)),
    unit: 'pct_wknd',
  };
}
