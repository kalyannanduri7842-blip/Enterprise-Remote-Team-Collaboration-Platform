import { evaluateFirstResponseSla } from '../../modules/sprint25/first-response-sla';

describe('evaluateFirstResponseSla', () => {
  it('approves nominal first_response_sla_score values inside [5, 240] minutes', () => {
    const ok = evaluateFirstResponseSla({ entityKey: 'reviews-101', observedMetric: 122.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 240 and rejects negative inputs', () => {
    const over = evaluateFirstResponseSla({ entityKey: 'reviews-102', observedMetric: 298.75 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateFirstResponseSla({ entityKey: '', observedMetric: 122.5 })).toThrow('entityKey');
    expect(() => evaluateFirstResponseSla({ entityKey: 'reviews-103', observedMetric: -1 })).toThrow('first_response_sla_score');
  });
});
