import { verifyPushCollapseMin } from '../../modules/sprint100/push-collapse-min';

describe('verifyPushCollapseMin', () => {
  it('passes valid push_collapse_min_val inside [1, 5] minutes', () => {
    const res = verifyPushCollapseMin({ subjectId: 'notify-100-a', measured: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5 and invalid inputs', () => {
    expect(verifyPushCollapseMin({ subjectId: 'notify-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyPushCollapseMin({ subjectId: '', measured: 3.0 })).toThrow('subjectId');
    expect(() => verifyPushCollapseMin({ subjectId: 'notify-100-c', measured: -3 })).toThrow('push_collapse_min_val');
  });
});
