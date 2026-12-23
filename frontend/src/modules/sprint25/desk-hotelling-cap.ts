export interface DeskHotellingCapInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface DeskHotellingCapResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'pct_full';
}

/**
 * Enforces workspace fire capacity and collaborative desk buffers.
 */
export function evaluateDeskHotellingCap(input: DeskHotellingCapInput): DeskHotellingCapResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite desk_hotelling_cap_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 10 && effectiveValue <= 90;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((90 - effectiveValue).toFixed(2)),
    unit: 'pct_full',
  };
}
