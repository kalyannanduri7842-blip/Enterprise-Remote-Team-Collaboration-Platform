export interface ShadowRotationsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ShadowRotationsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'shifts';
}

/**
 * Protects new engineers from cold on-call stress.
 */
export function verifyShadowRotations(params: ShadowRotationsParams): ShadowRotationsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid shadow_rotations_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 2 && normalizedValue <= 6,
    ceilingMargin: Number((6 - normalizedValue).toFixed(2)),
    unit: 'shifts',
  };
}
