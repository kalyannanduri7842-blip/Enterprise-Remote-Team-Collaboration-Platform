import { verifySnapshotGcMb } from '../../modules/sprint100/snapshot-gc-mb';

describe('verifySnapshotGcMb', () => {
  it('passes valid snapshot_gc_mb_val inside [0.1, 12] MB', () => {
    const res = verifySnapshotGcMb({ subjectId: 'whiteboard-100-a', measured: 6.05 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 12 and invalid inputs', () => {
    expect(verifySnapshotGcMb({ subjectId: 'whiteboard-100-b', measured: 16.0 }).passed).toBe(false);
    expect(() => verifySnapshotGcMb({ subjectId: '', measured: 6.05 })).toThrow('subjectId');
    expect(() => verifySnapshotGcMb({ subjectId: 'whiteboard-100-c', measured: -3 })).toThrow('snapshot_gc_mb_val');
  });
});
