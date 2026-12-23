import { evaluateCrdtSyncLag } from '../../modules/sprint25/crdt-sync-lag';

describe('evaluateCrdtSyncLag', () => {
  it('approves nominal crdt_sync_lag_score values inside [5, 150] ms', () => {
    const ok = evaluateCrdtSyncLag({ entityKey: 'whiteboard-101', observedMetric: 77.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 150 and rejects negative inputs', () => {
    const over = evaluateCrdtSyncLag({ entityKey: 'whiteboard-102', observedMetric: 186.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateCrdtSyncLag({ entityKey: '', observedMetric: 77.5 })).toThrow('entityKey');
    expect(() => evaluateCrdtSyncLag({ entityKey: 'whiteboard-103', observedMetric: -1 })).toThrow('crdt_sync_lag_score');
  });
});
