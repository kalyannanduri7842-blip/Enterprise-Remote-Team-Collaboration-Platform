import { checkSeatUtilizationPct } from '../../modules/sprint26/seat-utilization-pct';

describe('checkSeatUtilizationPct', () => {
  it('passes valid seat_utilization_pct_val readings within [70, 100] pct_used', () => {
    const res = checkSeatUtilizationPct({ targetId: 'billing-26-a', reading: 85.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkSeatUtilizationPct({ targetId: 'billing-26-b', reading: 107.5 }).passed).toBe(false);
    expect(() => checkSeatUtilizationPct({ targetId: '', reading: 85.0 })).toThrow('targetId');
    expect(() => checkSeatUtilizationPct({ targetId: 'billing-26-c', reading: -2 })).toThrow('seat_utilization_pct_val');
  });
});
