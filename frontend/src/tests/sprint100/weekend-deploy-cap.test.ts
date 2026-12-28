import { verifyWeekendDeployCap } from '../../modules/sprint100/weekend-deploy-cap';

describe('verifyWeekendDeployCap', () => {
  it('passes valid weekend_deploy_cap_val inside [0, 2] pct_wknd', () => {
    const res = verifyWeekendDeployCap({ subjectId: 'workload-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 2 and invalid inputs', () => {
    expect(verifyWeekendDeployCap({ subjectId: 'workload-100-b', measured: 6.0 }).passed).toBe(false);
    expect(() => verifyWeekendDeployCap({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyWeekendDeployCap({ subjectId: 'workload-100-c', measured: -3 })).toThrow('weekend_deploy_cap_val');
  });
});
