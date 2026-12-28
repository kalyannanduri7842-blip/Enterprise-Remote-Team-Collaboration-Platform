import { verifyNightPingDefer } from '../../modules/sprint100/night-ping-defer';

describe('verifyNightPingDefer', () => {
  it('passes valid night_ping_defer_val inside [95, 100] pct', () => {
    const res = verifyNightPingDefer({ subjectId: 'timezone-100-a', measured: 97.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyNightPingDefer({ subjectId: 'timezone-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyNightPingDefer({ subjectId: '', measured: 97.5 })).toThrow('subjectId');
    expect(() => verifyNightPingDefer({ subjectId: 'timezone-100-c', measured: -3 })).toThrow('night_ping_defer_val');
  });
});
