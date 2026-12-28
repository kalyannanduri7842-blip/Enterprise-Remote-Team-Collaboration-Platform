import { verifyCiBuildMinutes } from '../../modules/sprint100/ci-build-minutes';

describe('verifyCiBuildMinutes', () => {
  it('passes valid ci_build_minutes_val inside [1, 8] minutes', () => {
    const res = verifyCiBuildMinutes({ subjectId: 'devops-100-a', measured: 4.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 8 and invalid inputs', () => {
    expect(verifyCiBuildMinutes({ subjectId: 'devops-100-b', measured: 12.0 }).passed).toBe(false);
    expect(() => verifyCiBuildMinutes({ subjectId: '', measured: 4.5 })).toThrow('subjectId');
    expect(() => verifyCiBuildMinutes({ subjectId: 'devops-100-c', measured: -3 })).toThrow('ci_build_minutes_val');
  });
});
