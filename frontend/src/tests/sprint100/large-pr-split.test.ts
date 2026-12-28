import { verifyLargePrSplit } from '../../modules/sprint100/large-pr-split';

describe('verifyLargePrSplit', () => {
  it('passes valid large_pr_split_val inside [1, 18] files', () => {
    const res = verifyLargePrSplit({ subjectId: 'reviews-100-a', measured: 9.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 18 and invalid inputs', () => {
    expect(verifyLargePrSplit({ subjectId: 'reviews-100-b', measured: 22.25 }).passed).toBe(false);
    expect(() => verifyLargePrSplit({ subjectId: '', measured: 9.5 })).toThrow('subjectId');
    expect(() => verifyLargePrSplit({ subjectId: 'reviews-100-c', measured: -3 })).toThrow('large_pr_split_val');
  });
});
