import { verifyScopeCreepPct } from '../../modules/sprint100/scope-creep-pct';

describe('verifyScopeCreepPct', () => {
  it('passes valid scope_creep_pct_val inside [0, 15] pct_added', () => {
    const res = verifyScopeCreepPct({ subjectId: 'sprints-100-a', measured: 7.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 15 and invalid inputs', () => {
    expect(verifyScopeCreepPct({ subjectId: 'sprints-100-b', measured: 19.0 }).passed).toBe(false);
    expect(() => verifyScopeCreepPct({ subjectId: '', measured: 7.5 })).toThrow('subjectId');
    expect(() => verifyScopeCreepPct({ subjectId: 'sprints-100-c', measured: -3 })).toThrow('scope_creep_pct_val');
  });
});
