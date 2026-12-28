import { verifyCrossTeamDep } from '../../modules/sprint100/cross-team-dep';

describe('verifyCrossTeamDep', () => {
  it('passes valid cross_team_dep_val inside [0, 3] deps', () => {
    const res = verifyCrossTeamDep({ subjectId: 'okr-100-a', measured: 1.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 3 and invalid inputs', () => {
    expect(verifyCrossTeamDep({ subjectId: 'okr-100-b', measured: 7.0 }).passed).toBe(false);
    expect(() => verifyCrossTeamDep({ subjectId: '', measured: 1.5 })).toThrow('subjectId');
    expect(() => verifyCrossTeamDep({ subjectId: 'okr-100-c', measured: -3 })).toThrow('cross_team_dep_val');
  });
});
