import { verifyAiSummaryTokens } from '../../modules/sprint100/ai-summary-tokens';

describe('verifyAiSummaryTokens', () => {
  it('passes valid ai_summary_tokens_val inside [1000, 250000] tokens', () => {
    const res = verifyAiSummaryTokens({ subjectId: 'billing-100-a', measured: 125500.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 250000 and invalid inputs', () => {
    expect(verifyAiSummaryTokens({ subjectId: 'billing-100-b', measured: 312250.0 }).passed).toBe(false);
    expect(() => verifyAiSummaryTokens({ subjectId: '', measured: 125500.0 })).toThrow('subjectId');
    expect(() => verifyAiSummaryTokens({ subjectId: 'billing-100-c', measured: -3 })).toThrow('ai_summary_tokens_val');
  });
});
