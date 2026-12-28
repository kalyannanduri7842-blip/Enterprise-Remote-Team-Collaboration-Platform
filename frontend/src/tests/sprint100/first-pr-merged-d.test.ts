import { verifyFirstPrMergedD } from '../../modules/sprint100/first-pr-merged-d';

describe('verifyFirstPrMergedD', () => {
  it('passes valid first_pr_merged_d_val inside [1, 5] days', () => {
    const res = verifyFirstPrMergedD({ subjectId: 'hiring-100-a', measured: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5 and invalid inputs', () => {
    expect(verifyFirstPrMergedD({ subjectId: 'hiring-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyFirstPrMergedD({ subjectId: '', measured: 3.0 })).toThrow('subjectId');
    expect(() => verifyFirstPrMergedD({ subjectId: 'hiring-100-c', measured: -3 })).toThrow('first_pr_merged_d_val');
  });
});
