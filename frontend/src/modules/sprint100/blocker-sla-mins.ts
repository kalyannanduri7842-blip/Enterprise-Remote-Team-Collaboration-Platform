export interface BlockerSlaMinsParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface BlockerSlaMinsReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'minutes';
}

/**
 * Keeps distributed teammates unblocked rapidly.
 */
export function verifyBlockerSlaMins(params: BlockerSlaMinsParams): BlockerSlaMinsReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid blocker_sla_mins_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1 && normalizedValue <= 60,
    ceilingMargin: Number((60 - normalizedValue).toFixed(2)),
    unit: 'minutes',
  };
}
