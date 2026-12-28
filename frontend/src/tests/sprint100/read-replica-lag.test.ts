import { verifyReadReplicaLag } from '../../modules/sprint100/read-replica-lag';

describe('verifyReadReplicaLag', () => {
  it('passes valid read_replica_lag_val inside [0, 250] ms', () => {
    const res = verifyReadReplicaLag({ subjectId: 'db-100-a', measured: 125.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 250 and invalid inputs', () => {
    expect(verifyReadReplicaLag({ subjectId: 'db-100-b', measured: 312.5 }).passed).toBe(false);
    expect(() => verifyReadReplicaLag({ subjectId: '', measured: 125.0 })).toThrow('subjectId');
    expect(() => verifyReadReplicaLag({ subjectId: 'db-100-c', measured: -3 })).toThrow('read_replica_lag_val');
  });
});
