import { verifyCrdtMergeOps } from '../../modules/sprint100/crdt-merge-ops';

describe('verifyCrdtMergeOps', () => {
  it('passes valid crdt_merge_ops_val inside [10, 500] ops_sec', () => {
    const res = verifyCrdtMergeOps({ subjectId: 'whiteboard-100-a', measured: 255.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 500 and invalid inputs', () => {
    expect(verifyCrdtMergeOps({ subjectId: 'whiteboard-100-b', measured: 622.5 }).passed).toBe(false);
    expect(() => verifyCrdtMergeOps({ subjectId: '', measured: 255.0 })).toThrow('subjectId');
    expect(() => verifyCrdtMergeOps({ subjectId: 'whiteboard-100-c', measured: -3 })).toThrow('crdt_merge_ops_val');
  });
});
