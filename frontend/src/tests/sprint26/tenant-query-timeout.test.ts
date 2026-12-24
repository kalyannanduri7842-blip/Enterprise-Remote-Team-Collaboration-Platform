import { checkTenantQueryTimeout } from '../../modules/sprint26/tenant-query-timeout';

describe('checkTenantQueryTimeout', () => {
  it('passes valid tenant_query_timeout_val readings within [5, 2000] ms', () => {
    const res = checkTenantQueryTimeout({ targetId: 'db-26-a', reading: 1002.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 2000 and validates bounds', () => {
    expect(checkTenantQueryTimeout({ targetId: 'db-26-b', reading: 2498.75 }).passed).toBe(false);
    expect(() => checkTenantQueryTimeout({ targetId: '', reading: 1002.5 })).toThrow('targetId');
    expect(() => checkTenantQueryTimeout({ targetId: 'db-26-c', reading: -2 })).toThrow('tenant_query_timeout_val');
  });
});
