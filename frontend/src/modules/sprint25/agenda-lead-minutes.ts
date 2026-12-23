export interface AgendaLeadMinutesInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface AgendaLeadMinutesResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'mins_prior';
}

/**
 * Requires written pre-read shared at least 30m prior.
 */
export function evaluateAgendaLeadMinutes(input: AgendaLeadMinutesInput): AgendaLeadMinutesResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite agenda_lead_minutes_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 30 && effectiveValue <= 1440;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((1440 - effectiveValue).toFixed(2)),
    unit: 'mins_prior',
  };
}
