import { evaluateContextSwitchIdx } from '../../modules/sprint25/context-switch-idx';

describe('evaluateContextSwitchIdx', () => {
  it('approves nominal context_switch_idx_score values inside [0, 25] interrupts', () => {
    const ok = evaluateContextSwitchIdx({ entityKey: 'focus-101', observedMetric: 12.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 25 and rejects negative inputs', () => {
    const over = evaluateContextSwitchIdx({ entityKey: 'focus-102', observedMetric: 31.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateContextSwitchIdx({ entityKey: '', observedMetric: 12.5 })).toThrow('entityKey');
    expect(() => evaluateContextSwitchIdx({ entityKey: 'focus-103', observedMetric: -1 })).toThrow('context_switch_idx_score');
  });
});
