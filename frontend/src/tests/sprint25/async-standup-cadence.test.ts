import { evaluateAsyncStandupCadence } from '../../modules/sprint25/async-standup-cadence';

describe('evaluateAsyncStandupCadence', () => {
  it('approves nominal async_standup_cadence_score values inside [85, 100] pct', () => {
    const ok = evaluateAsyncStandupCadence({ entityKey: 'standups-101', observedMetric: 92.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateAsyncStandupCadence({ entityKey: 'standups-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateAsyncStandupCadence({ entityKey: '', observedMetric: 92.5 })).toThrow('entityKey');
    expect(() => evaluateAsyncStandupCadence({ entityKey: 'standups-103', observedMetric: -1 })).toThrow('async_standup_cadence_score');
  });
});
