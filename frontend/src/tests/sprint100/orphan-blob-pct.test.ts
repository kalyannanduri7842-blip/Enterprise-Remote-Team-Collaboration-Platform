import { verifyOrphanBlobPct } from '../../modules/sprint100/orphan-blob-pct';

describe('verifyOrphanBlobPct', () => {
  it('passes valid orphan_blob_pct_val inside [0, 3] pct_orphan', () => {
    const res = verifyOrphanBlobPct({ subjectId: 'files-100-a', measured: 1.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 3 and invalid inputs', () => {
    expect(verifyOrphanBlobPct({ subjectId: 'files-100-b', measured: 7.0 }).passed).toBe(false);
    expect(() => verifyOrphanBlobPct({ subjectId: '', measured: 1.5 })).toThrow('subjectId');
    expect(() => verifyOrphanBlobPct({ subjectId: 'files-100-c', measured: -3 })).toThrow('orphan_blob_pct_val');
  });
});
