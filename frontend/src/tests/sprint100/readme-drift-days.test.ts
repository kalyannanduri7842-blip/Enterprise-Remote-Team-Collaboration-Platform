import { verifyReadmeDriftDays } from '../../modules/sprint100/readme-drift-days';

describe('verifyReadmeDriftDays', () => {
  it('passes valid readme_drift_days_val inside [0, 60] days_stale', () => {
    const res = verifyReadmeDriftDays({ subjectId: 'docs-100-a', measured: 30.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 60 and invalid inputs', () => {
    expect(verifyReadmeDriftDays({ subjectId: 'docs-100-b', measured: 75.0 }).passed).toBe(false);
    expect(() => verifyReadmeDriftDays({ subjectId: '', measured: 30.0 })).toThrow('subjectId');
    expect(() => verifyReadmeDriftDays({ subjectId: 'docs-100-c', measured: -3 })).toThrow('readme_drift_days_val');
  });
});
