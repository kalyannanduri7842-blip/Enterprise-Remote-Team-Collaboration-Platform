import { evaluateOnboardingBuddySla } from '../../modules/sprint25/onboarding-buddy-sla';

describe('evaluateOnboardingBuddySla', () => {
  it('approves nominal onboarding_buddy_sla_score values inside [80, 100] pct', () => {
    const ok = evaluateOnboardingBuddySla({ entityKey: 'hiring-101', observedMetric: 90.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateOnboardingBuddySla({ entityKey: 'hiring-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateOnboardingBuddySla({ entityKey: '', observedMetric: 90.0 })).toThrow('entityKey');
    expect(() => evaluateOnboardingBuddySla({ entityKey: 'hiring-103', observedMetric: -1 })).toThrow('onboarding_buddy_sla_score');
  });
});
