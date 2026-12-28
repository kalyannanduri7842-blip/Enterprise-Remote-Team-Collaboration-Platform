export interface MakerBlockStreakParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface MakerBlockStreakReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'days_wk';
}

/**
 * Measures sustainable deep engineering cadence.
 */
export function verifyMakerBlockStreak(params: MakerBlockStreakParams): MakerBlockStreakReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid maker_block_streak_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 3 && normalizedValue <= 7,
    ceilingMargin: Number((7 - normalizedValue).toFixed(2)),
    unit: 'days_wk',
  };
}
