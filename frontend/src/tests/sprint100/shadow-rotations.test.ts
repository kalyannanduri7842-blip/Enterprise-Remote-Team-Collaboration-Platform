import { verifyShadowRotations } from '../../modules/sprint100/shadow-rotations';

describe('verifyShadowRotations', () => {
  it('passes valid shadow_rotations_val inside [2, 6] shifts', () => {
    const res = verifyShadowRotations({ subjectId: 'oncall-100-a', measured: 4.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 6 and invalid inputs', () => {
    expect(verifyShadowRotations({ subjectId: 'oncall-100-b', measured: 10.0 }).passed).toBe(false);
    expect(() => verifyShadowRotations({ subjectId: '', measured: 4.0 })).toThrow('subjectId');
    expect(() => verifyShadowRotations({ subjectId: 'oncall-100-c', measured: -3 })).toThrow('shadow_rotations_val');
  });
});
