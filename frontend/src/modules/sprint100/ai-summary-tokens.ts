export interface AiSummaryTokensParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface AiSummaryTokensReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'tokens';
}

/**
 * Prevents runaway LLM API cost spikes per tenant.
 */
export function verifyAiSummaryTokens(params: AiSummaryTokensParams): AiSummaryTokensReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid ai_summary_tokens_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 1000 && normalizedValue <= 250000,
    ceilingMargin: Number((250000 - normalizedValue).toFixed(2)),
    unit: 'tokens',
  };
}
