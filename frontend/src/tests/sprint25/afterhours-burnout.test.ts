import { evaluateAfterhoursBurnout } from '../../modules/sprint25/afterhours-burnout';

describe('evaluateAfterhoursBurnout', () => {
  it('approves nominal afterhours_burnout_score values inside [0, 15] pct_afterhrs', () => {
    const ok = evaluateAfterhoursBurnout({ entityKey: 'workload-101', observedMetric: 7.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 15 and rejects negative inputs', () => {
    const over = evaluateAfterhoursBurnout({ entityKey: 'workload-102', observedMetric: 20.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateAfterhoursBurnout({ entityKey: '', observedMetric: 7.5 })).toThrow('entityKey');
    expect(() => evaluateAfterhoursBurnout({ entityKey: 'workload-103', observedMetric: -1 })).toThrow('afterhours_burnout_score');
  });
});
