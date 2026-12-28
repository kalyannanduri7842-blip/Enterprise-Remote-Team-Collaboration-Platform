import { verifyDmVsPublicPct } from '../../modules/sprint100/dm-vs-public-pct';

describe('verifyDmVsPublicPct', () => {
  it('passes valid dm_vs_public_pct_val inside [75, 100] pct_public', () => {
    const res = verifyDmVsPublicPct({ subjectId: 'chat-100-a', measured: 87.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyDmVsPublicPct({ subjectId: 'chat-100-b', measured: 106.25 }).passed).toBe(false);
    expect(() => verifyDmVsPublicPct({ subjectId: '', measured: 87.5 })).toThrow('subjectId');
    expect(() => verifyDmVsPublicPct({ subjectId: 'chat-100-c', measured: -3 })).toThrow('dm_vs_public_pct_val');
  });
});
