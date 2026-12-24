import { checkStaleInprogressDays } from '../../modules/sprint26/stale-inprogress-days';

describe('checkStaleInprogressDays', () => {
  it('passes valid stale_inprogress_days_val readings within [0, 3] days', () => {
    const res = checkStaleInprogressDays({ targetId: 'standups-26-a', reading: 1.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 3 and validates bounds', () => {
    expect(checkStaleInprogressDays({ targetId: 'standups-26-b', reading: 7.0 }).passed).toBe(false);
    expect(() => checkStaleInprogressDays({ targetId: '', reading: 1.5 })).toThrow('targetId');
    expect(() => checkStaleInprogressDays({ targetId: 'standups-26-c', reading: -2 })).toThrow('stale_inprogress_days_val');
  });
});
