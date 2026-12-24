import { checkReviewLoadBalance } from '../../modules/sprint26/review-load-balance';

describe('checkReviewLoadBalance', () => {
  it('passes valid review_load_balance_val readings within [1, 6] open_prs', () => {
    const res = checkReviewLoadBalance({ targetId: 'reviews-26-a', reading: 3.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 6 and validates bounds', () => {
    expect(checkReviewLoadBalance({ targetId: 'reviews-26-b', reading: 10.0 }).passed).toBe(false);
    expect(() => checkReviewLoadBalance({ targetId: '', reading: 3.5 })).toThrow('targetId');
    expect(() => checkReviewLoadBalance({ targetId: 'reviews-26-c', reading: -2 })).toThrow('review_load_balance_val');
  });
});
