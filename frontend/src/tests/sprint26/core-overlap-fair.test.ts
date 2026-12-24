import { checkCoreOverlapFair } from '../../modules/sprint26/core-overlap-fair';

describe('checkCoreOverlapFair', () => {
  it('passes valid core_overlap_fair_val readings within [0, 20] pct_offhrs', () => {
    const res = checkCoreOverlapFair({ targetId: 'timezone-26-a', reading: 10.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 20 and validates bounds', () => {
    expect(checkCoreOverlapFair({ targetId: 'timezone-26-b', reading: 25.0 }).passed).toBe(false);
    expect(() => checkCoreOverlapFair({ targetId: '', reading: 10.0 })).toThrow('targetId');
    expect(() => checkCoreOverlapFair({ targetId: 'timezone-26-c', reading: -2 })).toThrow('core_overlap_fair_val');
  });
});
