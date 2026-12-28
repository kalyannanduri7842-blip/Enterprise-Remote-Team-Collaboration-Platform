import { verifySearchHitP95Ms } from '../../modules/sprint100/search-hit-p95-ms';

describe('verifySearchHitP95Ms', () => {
  it('passes valid search_hit_p95_ms_val inside [5, 180] ms', () => {
    const res = verifySearchHitP95Ms({ subjectId: 'docs-100-a', measured: 92.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 180 and invalid inputs', () => {
    expect(verifySearchHitP95Ms({ subjectId: 'docs-100-b', measured: 223.75 }).passed).toBe(false);
    expect(() => verifySearchHitP95Ms({ subjectId: '', measured: 92.5 })).toThrow('subjectId');
    expect(() => verifySearchHitP95Ms({ subjectId: 'docs-100-c', measured: -3 })).toThrow('search_hit_p95_ms_val');
  });
});
