export interface OverlapHoursCalcInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface OverlapHoursCalcResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'hours';
}

/**
 * Computes shared core collaboration hours across global timezones.
 */
export function evaluateOverlapHoursCalc(input: OverlapHoursCalcInput): OverlapHoursCalcResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite overlap_hours_calc_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 2 && effectiveValue <= 8;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((8 - effectiveValue).toFixed(2)),
    unit: 'hours',
  };
}
