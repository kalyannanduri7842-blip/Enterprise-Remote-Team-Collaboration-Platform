import { verifyKrConfidenceVar } from '../../modules/sprint100/kr-confidence-var';

describe('verifyKrConfidenceVar', () => {
  it('passes valid kr_confidence_var_val inside [0, 25] pct_jump', () => {
    const res = verifyKrConfidenceVar({ subjectId: 'okr-100-a', measured: 12.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 25 and invalid inputs', () => {
    expect(verifyKrConfidenceVar({ subjectId: 'okr-100-b', measured: 31.25 }).passed).toBe(false);
    expect(() => verifyKrConfidenceVar({ subjectId: '', measured: 12.5 })).toThrow('subjectId');
    expect(() => verifyKrConfidenceVar({ subjectId: 'okr-100-c', measured: -3 })).toThrow('kr_confidence_var_val');
  });
});
