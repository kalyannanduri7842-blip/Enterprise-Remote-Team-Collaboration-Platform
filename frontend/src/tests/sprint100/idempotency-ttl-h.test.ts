import { verifyIdempotencyTtlH } from '../../modules/sprint100/idempotency-ttl-h';

describe('verifyIdempotencyTtlH', () => {
  it('passes valid idempotency_ttl_h_val inside [12, 48] hours', () => {
    const res = verifyIdempotencyTtlH({ subjectId: 'api-100-a', measured: 30.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 48 and invalid inputs', () => {
    expect(verifyIdempotencyTtlH({ subjectId: 'api-100-b', measured: 57.0 }).passed).toBe(false);
    expect(() => verifyIdempotencyTtlH({ subjectId: '', measured: 30.0 })).toThrow('subjectId');
    expect(() => verifyIdempotencyTtlH({ subjectId: 'api-100-c', measured: -3 })).toThrow('idempotency_ttl_h_val');
  });
});
