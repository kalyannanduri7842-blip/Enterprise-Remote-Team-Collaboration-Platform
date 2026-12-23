export interface SprintCarryoverPctInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface SprintCarryoverPctResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'pct';
}

/**
 * Flags planning overcommitment when carryover exceeds 20%.
 */
export function evaluateSprintCarryoverPct(input: SprintCarryoverPctInput): SprintCarryoverPctResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite sprint_carryover_pct_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 0 && effectiveValue <= 20;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((20 - effectiveValue).toFixed(2)),
    unit: 'pct',
  };
}
