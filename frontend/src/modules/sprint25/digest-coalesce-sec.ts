export interface DigestCoalesceSecInput {
  readonly entityKey: string;
  readonly observedMetric: number;
  readonly modifierRate?: number;
}

export interface DigestCoalesceSecResult {
  readonly entityKey: string;
  readonly effectiveValue: number;
  readonly compliant: boolean;
  readonly headroom: number;
  readonly unit: 'seconds';
}

/**
 * Groups rapid chat mentions into calm digest notifications.
 */
export function evaluateDigestCoalesceSec(input: DigestCoalesceSecInput): DigestCoalesceSecResult {
  if (!input.entityKey.trim()) {
    throw new Error('entityKey must not be blank');
  }
  const mod = input.modifierRate ?? 0;
  if (!Number.isFinite(input.observedMetric) || input.observedMetric < 0 || !Number.isFinite(mod) || mod < 0) {
    throw new Error('Invalid negative or non-finite digest_coalesce_sec_score parameter');
  }
  const effectiveValue = Number((input.observedMetric * (1 + mod)).toFixed(2));
  const compliant = effectiveValue >= 30 && effectiveValue <= 300;
  return {
    entityKey: input.entityKey.trim(),
    effectiveValue,
    compliant,
    headroom: Number((300 - effectiveValue).toFixed(2)),
    unit: 'seconds',
  };
}
