export interface EmailUnsubscribeParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface EmailUnsubscribeReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'ms';
}

/**
 * Honors CAN-SPAM / user preference hygiene.
 */
export function verifyEmailUnsubscribe(params: EmailUnsubscribeParams): EmailUnsubscribeReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid email_unsubscribe_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 5 && normalizedValue <= 100,
    ceilingMargin: Number((100 - normalizedValue).toFixed(2)),
    unit: 'ms',
  };
}
