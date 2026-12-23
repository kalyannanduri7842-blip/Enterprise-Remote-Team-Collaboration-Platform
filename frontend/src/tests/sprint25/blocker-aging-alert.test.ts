import { evaluateBlockerAgingAlert } from '../../modules/sprint25/blocker-aging-alert';

describe('evaluateBlockerAgingAlert', () => {
  it('approves nominal blocker_aging_alert_score values inside [0, 12] hours', () => {
    const ok = evaluateBlockerAgingAlert({ entityKey: 'standups-101', observedMetric: 6.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 12 and rejects negative inputs', () => {
    const over = evaluateBlockerAgingAlert({ entityKey: 'standups-102', observedMetric: 17.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateBlockerAgingAlert({ entityKey: '', observedMetric: 6.0 })).toThrow('entityKey');
    expect(() => evaluateBlockerAgingAlert({ entityKey: 'standups-103', observedMetric: -1 })).toThrow('blocker_aging_alert_score');
  });
});
