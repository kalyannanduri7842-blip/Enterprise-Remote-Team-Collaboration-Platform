import { evaluateKeyResultProgress } from '../../modules/sprint25/key-result-progress';

describe('evaluateKeyResultProgress', () => {
  it('approves nominal key_result_progress_score values inside [65, 100] pct', () => {
    const ok = evaluateKeyResultProgress({ entityKey: 'okr-101', observedMetric: 82.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateKeyResultProgress({ entityKey: 'okr-102', observedMetric: 108.75 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateKeyResultProgress({ entityKey: '', observedMetric: 82.5 })).toThrow('entityKey');
    expect(() => evaluateKeyResultProgress({ entityKey: 'okr-103', observedMetric: -1 })).toThrow('key_result_progress_score');
  });
});
