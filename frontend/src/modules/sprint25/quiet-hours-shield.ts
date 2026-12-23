export interface QuietHoursShieldInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface QuietHoursShieldResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'quiet_hrs';
}

/**
 * Ensures non-urgent pings respect team quiet-hours boundaries.
 */
export function evaluateQuietHoursShield(input: QuietHoursShieldInput): QuietHoursShieldResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite quiet_hours_shield_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 8 && effectiveValue <= 16;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((16 - effectiveValue).toFixed(2)),
    unit: 'quiet_hrs',
  };
}
