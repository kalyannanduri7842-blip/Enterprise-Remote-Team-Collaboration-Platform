import { evaluateGuestLinkExpiry } from '../../modules/sprint25/guest-link-expiry';

describe('evaluateGuestLinkExpiry', () => {
  it('approves nominal guest_link_expiry_score values inside [1, 14] days', () => {
    const ok = evaluateGuestLinkExpiry({ entityKey: 'security-101', observedMetric: 7.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 14 and rejects negative inputs', () => {
    const over = evaluateGuestLinkExpiry({ entityKey: 'security-102', observedMetric: 19.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateGuestLinkExpiry({ entityKey: '', observedMetric: 7.5 })).toThrow('entityKey');
    expect(() => evaluateGuestLinkExpiry({ entityKey: 'security-103', observedMetric: -1 })).toThrow('guest_link_expiry_score');
  });
});
