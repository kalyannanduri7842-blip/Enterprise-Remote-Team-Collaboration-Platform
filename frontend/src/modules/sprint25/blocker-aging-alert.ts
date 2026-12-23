export interface BlockerAgingAlertInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface BlockerAgingAlertResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'hours';
}

/**
 * Escalates tagged engineering blockers lingering past 12 hours.
 */
export function evaluateBlockerAgingAlert(input: BlockerAgingAlertInput): BlockerAgingAlertResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite blocker_aging_alert_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 0 && effectiveValue <= 12;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((12 - effectiveValue).toFixed(2)),
    unit: 'hours',
  };
}
