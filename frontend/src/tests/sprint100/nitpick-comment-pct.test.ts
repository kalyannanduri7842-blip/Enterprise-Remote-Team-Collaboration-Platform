import { verifyNitpickCommentPct } from '../../modules/sprint100/nitpick-comment-pct';

describe('verifyNitpickCommentPct', () => {
  it('passes valid nitpick_comment_pct_val inside [0, 15] pct_nits', () => {
    const res = verifyNitpickCommentPct({ subjectId: 'reviews-100-a', measured: 7.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 15 and invalid inputs', () => {
    expect(verifyNitpickCommentPct({ subjectId: 'reviews-100-b', measured: 19.0 }).passed).toBe(false);
    expect(() => verifyNitpickCommentPct({ subjectId: '', measured: 7.5 })).toThrow('subjectId');
    expect(() => verifyNitpickCommentPct({ subjectId: 'reviews-100-c', measured: -3 })).toThrow('nitpick_comment_pct_val');
  });
});
