import { verifyIndexBloatPct } from '../../modules/sprint100/index-bloat-pct';

describe('verifyIndexBloatPct', () => {
  it('passes valid index_bloat_pct_val inside [0, 25] pct_bloat', () => {
    const res = verifyIndexBloatPct({ subjectId: 'db-100-a', measured: 12.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 25 and invalid inputs', () => {
    expect(verifyIndexBloatPct({ subjectId: 'db-100-b', measured: 31.25 }).passed).toBe(false);
    expect(() => verifyIndexBloatPct({ subjectId: '', measured: 12.5 })).toThrow('subjectId');
    expect(() => verifyIndexBloatPct({ subjectId: 'db-100-c', measured: -3 })).toThrow('index_bloat_pct_val');
  });
});
