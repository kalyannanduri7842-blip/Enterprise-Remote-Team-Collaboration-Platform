import { evaluateDigestCoalesceSec } from '../../modules/sprint25/digest-coalesce-sec';

describe('evaluateDigestCoalesceSec', () => {
  it('approves nominal digest_coalesce_sec_score values inside [30, 300] seconds', () => {
    const ok = evaluateDigestCoalesceSec({ entityKey: 'notifications-101', observedMetric: 165.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 300 and rejects negative inputs', () => {
    const over = evaluateDigestCoalesceSec({ entityKey: 'notifications-102', observedMetric: 367.5 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateDigestCoalesceSec({ entityKey: '', observedMetric: 165.0 })).toThrow('entityKey');
    expect(() => evaluateDigestCoalesceSec({ entityKey: 'notifications-103', observedMetric: -1 })).toThrow('digest_coalesce_sec_score');
  });
});
