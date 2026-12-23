export interface FirstResponseSlaInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface FirstResponseSlaResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'minutes';
}

/**
 * Tracks code review turnaround latency across engineering squads.
 */
export function evaluateFirstResponseSla(input: FirstResponseSlaInput): FirstResponseSlaResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite first_response_sla_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 5 && effectiveValue <= 240;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((240 - effectiveValue).toFixed(2)),
    unit: 'minutes',
  };
}
