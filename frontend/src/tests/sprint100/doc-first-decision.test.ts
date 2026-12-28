import { verifyDocFirstDecision } from '../../modules/sprint100/doc-first-decision';

describe('verifyDocFirstDecision', () => {
  it('passes valid doc_first_decision_val inside [80, 100] pct', () => {
    const res = verifyDocFirstDecision({ subjectId: 'meetings-100-a', measured: 90.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyDocFirstDecision({ subjectId: 'meetings-100-b', measured: 105.0 }).passed).toBe(false);
    expect(() => verifyDocFirstDecision({ subjectId: '', measured: 90.0 })).toThrow('subjectId');
    expect(() => verifyDocFirstDecision({ subjectId: 'meetings-100-c', measured: -3 })).toThrow('doc_first_decision_val');
  });
});
