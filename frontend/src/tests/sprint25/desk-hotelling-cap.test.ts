import { evaluateDeskHotellingCap } from '../../modules/sprint25/desk-hotelling-cap';

describe('evaluateDeskHotellingCap', () => {
  it('approves nominal desk_hotelling_cap_score values inside [10, 90] pct_full', () => {
    const ok = evaluateDeskHotellingCap({ entityKey: 'hybrid-101', observedMetric: 50.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 90 and rejects negative inputs', () => {
    const over = evaluateDeskHotellingCap({ entityKey: 'hybrid-102', observedMetric: 110.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateDeskHotellingCap({ entityKey: '', observedMetric: 50.0 })).toThrow('entityKey');
    expect(() => evaluateDeskHotellingCap({ entityKey: 'hybrid-103', observedMetric: -1 })).toThrow('desk_hotelling_cap_score');
  });
});
