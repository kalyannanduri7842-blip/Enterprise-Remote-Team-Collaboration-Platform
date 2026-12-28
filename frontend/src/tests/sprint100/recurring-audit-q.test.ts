import { verifyRecurringAuditQ } from '../../modules/sprint100/recurring-audit-q';

describe('verifyRecurringAuditQ', () => {
  it('passes valid recurring_audit_q_val inside [0, 90] days_old', () => {
    const res = verifyRecurringAuditQ({ subjectId: 'meetings-100-a', measured: 45.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifyRecurringAuditQ({ subjectId: 'meetings-100-b', measured: 112.5 }).passed).toBe(false);
    expect(() => verifyRecurringAuditQ({ subjectId: '', measured: 45.0 })).toThrow('subjectId');
    expect(() => verifyRecurringAuditQ({ subjectId: 'meetings-100-c', measured: -3 })).toThrow('recurring_audit_q_val');
  });
});
