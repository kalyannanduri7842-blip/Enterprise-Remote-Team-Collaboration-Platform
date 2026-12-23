import { evaluateCycleTimeSla } from '../../modules/sprint25/cycle-time-sla';

describe('evaluateCycleTimeSla', () => {
  it('approves nominal cycle_time_sla_score values inside [1, 48] hours', () => {
    const ok = evaluateCycleTimeSla({ entityKey: 'sprints-101', observedMetric: 24.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 48 and rejects negative inputs', () => {
    const over = evaluateCycleTimeSla({ entityKey: 'sprints-102', observedMetric: 59.75 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateCycleTimeSla({ entityKey: '', observedMetric: 24.5 })).toThrow('entityKey');
    expect(() => evaluateCycleTimeSla({ entityKey: 'sprints-103', observedMetric: -1 })).toThrow('cycle_time_sla_score');
  });
});
