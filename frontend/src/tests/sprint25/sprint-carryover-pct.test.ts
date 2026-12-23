import { evaluateSprintCarryoverPct } from '../../modules/sprint25/sprint-carryover-pct';

describe('evaluateSprintCarryoverPct', () => {
  it('approves nominal sprint_carryover_pct_score values inside [0, 20] pct', () => {
    const ok = evaluateSprintCarryoverPct({ entityKey: 'sprints-101', observedMetric: 10.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 20 and rejects negative inputs', () => {
    const over = evaluateSprintCarryoverPct({ entityKey: 'sprints-102', observedMetric: 25.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateSprintCarryoverPct({ entityKey: '', observedMetric: 10.0 })).toThrow('entityKey');
    expect(() => evaluateSprintCarryoverPct({ entityKey: 'sprints-103', observedMetric: -1 })).toThrow('sprint_carryover_pct_score');
  });
});
