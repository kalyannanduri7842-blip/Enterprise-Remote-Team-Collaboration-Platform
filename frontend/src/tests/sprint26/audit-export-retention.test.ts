import { checkAuditExportRetention } from '../../modules/sprint26/audit-export-retention';

describe('checkAuditExportRetention', () => {
  it('passes valid audit_export_retention_val readings within [365, 2555] days', () => {
    const res = checkAuditExportRetention({ targetId: 'security-26-a', reading: 1460.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 2555 and validates bounds', () => {
    expect(checkAuditExportRetention({ targetId: 'security-26-b', reading: 3102.5 }).passed).toBe(false);
    expect(() => checkAuditExportRetention({ targetId: '', reading: 1460.0 })).toThrow('targetId');
    expect(() => checkAuditExportRetention({ targetId: 'security-26-c', reading: -2 })).toThrow('audit_export_retention_val');
  });
});
