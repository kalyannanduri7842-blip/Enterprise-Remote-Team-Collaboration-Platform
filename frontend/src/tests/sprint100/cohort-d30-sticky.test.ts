import { verifyCohortD30Sticky } from '../../modules/sprint100/cohort-d30-sticky';

describe('verifyCohortD30Sticky', () => {
  it('passes valid cohort_d30_sticky_val inside [65, 100] pct', () => {
    const res = verifyCohortD30Sticky({ subjectId: 'analytics-100-a', measured: 82.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyCohortD30Sticky({ subjectId: 'analytics-100-b', measured: 108.75 }).passed).toBe(false);
    expect(() => verifyCohortD30Sticky({ subjectId: '', measured: 82.5 })).toThrow('subjectId');
    expect(() => verifyCohortD30Sticky({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('cohort_d30_sticky_val');
  });
});
