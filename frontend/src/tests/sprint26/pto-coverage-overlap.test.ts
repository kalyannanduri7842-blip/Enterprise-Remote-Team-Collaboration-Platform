import { checkPtoCoverageOverlap } from '../../modules/sprint26/pto-coverage-overlap';

describe('checkPtoCoverageOverlap', () => {
  it('passes valid pto_coverage_overlap_val readings within [2, 60] days_lead', () => {
    const res = checkPtoCoverageOverlap({ targetId: 'workload-26-a', reading: 31.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 60 and validates bounds', () => {
    expect(checkPtoCoverageOverlap({ targetId: 'workload-26-b', reading: 74.5 }).passed).toBe(false);
    expect(() => checkPtoCoverageOverlap({ targetId: '', reading: 31.0 })).toThrow('targetId');
    expect(() => checkPtoCoverageOverlap({ targetId: 'workload-26-c', reading: -2 })).toThrow('pto_coverage_overlap_val');
  });
});
