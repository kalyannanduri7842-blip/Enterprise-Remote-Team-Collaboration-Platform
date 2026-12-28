import { verifyRunbookAttachPct } from '../../modules/sprint100/runbook-attach-pct';

describe('verifyRunbookAttachPct', () => {
  it('passes valid runbook_attach_pct_val inside [95, 100] pct', () => {
    const res = verifyRunbookAttachPct({ subjectId: 'oncall-100-a', measured: 97.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyRunbookAttachPct({ subjectId: 'oncall-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyRunbookAttachPct({ subjectId: '', measured: 97.5 })).toThrow('subjectId');
    expect(() => verifyRunbookAttachPct({ subjectId: 'oncall-100-c', measured: -3 })).toThrow('runbook_attach_pct_val');
  });
});
