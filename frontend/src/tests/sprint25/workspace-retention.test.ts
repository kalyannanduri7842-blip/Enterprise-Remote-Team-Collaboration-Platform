import { evaluateWorkspaceRetention } from '../../modules/sprint25/workspace-retention';

describe('evaluateWorkspaceRetention', () => {
  it('approves nominal workspace_retention_score values inside [80, 100] pct', () => {
    const ok = evaluateWorkspaceRetention({ entityKey: 'analytics-101', observedMetric: 90.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateWorkspaceRetention({ entityKey: 'analytics-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateWorkspaceRetention({ entityKey: '', observedMetric: 90.0 })).toThrow('entityKey');
    expect(() => evaluateWorkspaceRetention({ entityKey: 'analytics-103', observedMetric: -1 })).toThrow('workspace_retention_score');
  });
});
