import { evaluateWipKanbanLimit } from '../../modules/sprint25/wip-kanban-limit';

describe('evaluateWipKanbanLimit', () => {
  it('approves nominal wip_kanban_limit_score values inside [1, 4] tickets', () => {
    const ok = evaluateWipKanbanLimit({ entityKey: 'sprints-101', observedMetric: 2.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 4 and rejects negative inputs', () => {
    const over = evaluateWipKanbanLimit({ entityKey: 'sprints-102', observedMetric: 9.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateWipKanbanLimit({ entityKey: '', observedMetric: 2.5 })).toThrow('entityKey');
    expect(() => evaluateWipKanbanLimit({ entityKey: 'sprints-103', observedMetric: -1 })).toThrow('wip_kanban_limit_score');
  });
});
