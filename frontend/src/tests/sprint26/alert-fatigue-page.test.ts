import { checkAlertFatiguePage } from '../../modules/sprint26/alert-fatigue-page';

describe('checkAlertFatiguePage', () => {
  it('passes valid alert_fatigue_page_val readings within [0, 6] pages_wk', () => {
    const res = checkAlertFatiguePage({ targetId: 'oncall-26-a', reading: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 6 and validates bounds', () => {
    expect(checkAlertFatiguePage({ targetId: 'oncall-26-b', reading: 10.0 }).passed).toBe(false);
    expect(() => checkAlertFatiguePage({ targetId: '', reading: 3.0 })).toThrow('targetId');
    expect(() => checkAlertFatiguePage({ targetId: 'oncall-26-c', reading: -2 })).toThrow('alert_fatigue_page_val');
  });
});
