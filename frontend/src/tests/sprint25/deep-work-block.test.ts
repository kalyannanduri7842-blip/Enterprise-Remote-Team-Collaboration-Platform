import { evaluateDeepWorkBlock } from '../../modules/sprint25/deep-work-block';

describe('evaluateDeepWorkBlock', () => {
  it('approves nominal deep_work_block_score values inside [120, 360] minutes', () => {
    const ok = evaluateDeepWorkBlock({ entityKey: 'focus-101', observedMetric: 240.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 360 and rejects negative inputs', () => {
    const over = evaluateDeepWorkBlock({ entityKey: 'focus-102', observedMetric: 420.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateDeepWorkBlock({ entityKey: '', observedMetric: 240.0 })).toThrow('entityKey');
    expect(() => evaluateDeepWorkBlock({ entityKey: 'focus-103', observedMetric: -1 })).toThrow('deep_work_block_score');
  });
});
