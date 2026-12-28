import { verifyInvoiceOveragePct } from '../../modules/sprint100/invoice-overage-pct';

describe('verifyInvoiceOveragePct', () => {
  it('passes valid invoice_overage_pct_val inside [0, 20] pct', () => {
    const res = verifyInvoiceOveragePct({ subjectId: 'billing-100-a', measured: 10.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 20 and invalid inputs', () => {
    expect(verifyInvoiceOveragePct({ subjectId: 'billing-100-b', measured: 25.0 }).passed).toBe(false);
    expect(() => verifyInvoiceOveragePct({ subjectId: '', measured: 10.0 })).toThrow('subjectId');
    expect(() => verifyInvoiceOveragePct({ subjectId: 'billing-100-c', measured: -3 })).toThrow('invoice_overage_pct_val');
  });
});
