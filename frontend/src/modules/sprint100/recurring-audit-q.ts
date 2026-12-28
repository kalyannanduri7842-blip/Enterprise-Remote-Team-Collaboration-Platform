export interface RecurringAuditQParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface RecurringAuditQReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'days_old';
}

/**
 * Cleans zombie weekly calendar holds automatically.
 */
export function verifyRecurringAuditQ(params: RecurringAuditQParams): RecurringAuditQReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid recurring_audit_q_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 0 && normalizedValue <= 90,
    ceilingMargin: Number((90 - normalizedValue).toFixed(2)),
    unit: 'days_old',
  };
}
