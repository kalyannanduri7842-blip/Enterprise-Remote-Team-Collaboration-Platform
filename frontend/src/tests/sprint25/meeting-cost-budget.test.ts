import { evaluateMeetingCostBudget } from '../../modules/sprint25/meeting-cost-budget';

describe('evaluateMeetingCostBudget', () => {
  it('approves nominal meeting_cost_budget_score values inside [15, 60] minutes', () => {
    const ok = evaluateMeetingCostBudget({ entityKey: 'meetings-101', observedMetric: 37.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 60 and rejects negative inputs', () => {
    const over = evaluateMeetingCostBudget({ entityKey: 'meetings-102', observedMetric: 71.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateMeetingCostBudget({ entityKey: '', observedMetric: 37.5 })).toThrow('entityKey');
    expect(() => evaluateMeetingCostBudget({ entityKey: 'meetings-103', observedMetric: -1 })).toThrow('meeting_cost_budget_score');
  });
});
