import { checkRfcExpiryReview } from '../../modules/sprint26/rfc-expiry-review';

describe('checkRfcExpiryReview', () => {
  it('passes valid rfc_expiry_review_val readings within [1, 90] days_old', () => {
    const res = checkRfcExpiryReview({ targetId: 'docs-26-a', reading: 45.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 90 and validates bounds', () => {
    expect(checkRfcExpiryReview({ targetId: 'docs-26-b', reading: 112.25 }).passed).toBe(false);
    expect(() => checkRfcExpiryReview({ targetId: '', reading: 45.5 })).toThrow('targetId');
    expect(() => checkRfcExpiryReview({ targetId: 'docs-26-c', reading: -2 })).toThrow('rfc_expiry_review_val');
  });
});
