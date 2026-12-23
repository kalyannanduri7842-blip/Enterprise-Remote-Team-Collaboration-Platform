import { evaluateThreadResolutionRatio } from '../../modules/sprint25/thread-resolution-ratio';

describe('evaluateThreadResolutionRatio', () => {
  it('approves nominal thread_resolution_ratio_score values inside [70, 100] pct', () => {
    const ok = evaluateThreadResolutionRatio({ entityKey: 'chat-101', observedMetric: 85.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateThreadResolutionRatio({ entityKey: 'chat-102', observedMetric: 107.5 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateThreadResolutionRatio({ entityKey: '', observedMetric: 85.0 })).toThrow('entityKey');
    expect(() => evaluateThreadResolutionRatio({ entityKey: 'chat-103', observedMetric: -1 })).toThrow('thread_resolution_ratio_score');
  });
});
