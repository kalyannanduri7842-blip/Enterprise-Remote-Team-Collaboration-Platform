export interface CiBuildMinutesParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface CiBuildMinutesReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Keeps remote developer feedback loops snappy.
 */
export function verifyCiBuildMinutes(params: CiBuildMinutesParams): CiBuildMinutesReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ci_build_minutes_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 8,
    ceilingMargin: Number((8 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
