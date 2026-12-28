import { verifyRbacGuestScope } from '../../modules/sprint100/rbac-guest-scope';

describe('verifyRbacGuestScope', () => {
  it('passes valid rbac_guest_scope_val inside [1, 1] workspaces', () => {
    const res = verifyRbacGuestScope({ subjectId: 'security-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyRbacGuestScope({ subjectId: 'security-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyRbacGuestScope({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyRbacGuestScope({ subjectId: 'security-100-c', measured: -3 })).toThrow('rbac_guest_scope_val');
  });
});
