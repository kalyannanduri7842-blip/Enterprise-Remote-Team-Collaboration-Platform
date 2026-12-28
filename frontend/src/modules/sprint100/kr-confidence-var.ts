export interface KrConfidenceVarParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface KrConfidenceVarReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'pct_jump';
}

/**
 * Prompts transparent milestone risk check-ins.
 */
export function verifyKrConfidenceVar(params: KrConfidenceVarParams): KrConfidenceVarReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid kr_confidence_var_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 25,
    ceilingMargin: Number((25 - normalizedValue).toFixed(2)),
    unit: 'pct_jump',
  };
}
