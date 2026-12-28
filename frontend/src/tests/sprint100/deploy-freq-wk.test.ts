import { verifyDeployFreqWk } from '../../modules/sprint100/deploy-freq-wk';

describe('verifyDeployFreqWk', () => {
  it('passes valid deploy_freq_wk_val inside [10, 120] deploys_wk', () => {
    const res = verifyDeployFreqWk({ subjectId: 'sprints-100-a', measured: 65.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 120 and invalid inputs', () => {
    expect(verifyDeployFreqWk({ subjectId: 'sprints-100-b', measured: 147.5 }).passed).toBe(false);
    expect(() => verifyDeployFreqWk({ subjectId: '', measured: 65.0 })).toThrow('subjectId');
    expect(() => verifyDeployFreqWk({ subjectId: 'sprints-100-c', measured: -3 })).toThrow('deploy_freq_wk_val');
  });
});
