import { verifyScimDeprovisionS } from '../../modules/sprint100/scim-deprovision-s';

describe('verifyScimDeprovisionS', () => {
  it('passes valid scim_deprovision_s_val inside [1, 30] seconds', () => {
    const res = verifyScimDeprovisionS({ subjectId: 'security-100-a', measured: 15.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 30 and invalid inputs', () => {
    expect(verifyScimDeprovisionS({ subjectId: 'security-100-b', measured: 37.25 }).passed).toBe(false);
    expect(() => verifyScimDeprovisionS({ subjectId: '', measured: 15.5 })).toThrow('subjectId');
    expect(() => verifyScimDeprovisionS({ subjectId: 'security-100-c', measured: -3 })).toThrow('scim_deprovision_s_val');
  });
});
