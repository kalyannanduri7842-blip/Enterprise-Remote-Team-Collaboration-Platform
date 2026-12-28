export interface TransitAirHvacParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface TransitAirHvacReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ppm';
}

/**
 * Keeps collaborative conference rooms alert.
 */
export function verifyTransitAirHvac(params: TransitAirHvacParams): TransitAirHvacReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid transit_air_hvac_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 350 && normalizedValue <= 950,
    ceilingMargin: Number((950 - normalizedValue).toFixed(2)),
    unit: 'ppm',
  };
}
