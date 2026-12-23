import { evaluateAdrReviewQuorum } from '../../modules/sprint25/adr-review-quorum';

describe('evaluateAdrReviewQuorum', () => {
  it('approves nominal adr_review_quorum_score values inside [2, 6] signoffs', () => {
    const ok = evaluateAdrReviewQuorum({ entityKey: 'docs-101', observedMetric: 4.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 6 and rejects negative inputs', () => {
    const over = evaluateAdrReviewQuorum({ entityKey: 'docs-102', observedMetric: 11.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateAdrReviewQuorum({ entityKey: '', observedMetric: 4.0 })).toThrow('entityKey');
    expect(() => evaluateAdrReviewQuorum({ entityKey: 'docs-103', observedMetric: -1 })).toThrow('adr_review_quorum_score');
  });
});
