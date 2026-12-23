import { evaluatePrSizeDiffCap } from '../../modules/sprint25/pr-size-diff-cap';

describe('evaluatePrSizeDiffCap', () => {
  it('approves nominal pr_size_diff_cap_score values inside [10, 500] lines', () => {
    const ok = evaluatePrSizeDiffCap({ entityKey: 'reviews-101', observedMetric: 255.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 500 and rejects negative inputs', () => {
    const over = evaluatePrSizeDiffCap({ entityKey: 'reviews-102', observedMetric: 622.5 });
    expect(over.compliant).toBe(false);
    expect(() => evaluatePrSizeDiffCap({ entityKey: '', observedMetric: 255.0 })).toThrow('entityKey');
    expect(() => evaluatePrSizeDiffCap({ entityKey: 'reviews-103', observedMetric: -1 })).toThrow('pr_size_diff_cap_score');
  });
});
