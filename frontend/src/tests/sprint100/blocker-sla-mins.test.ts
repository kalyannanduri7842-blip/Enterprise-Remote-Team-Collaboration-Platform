import { verifyBlockerSlaMins } from '../../modules/sprint100/blocker-sla-mins';

describe('verifyBlockerSlaMins', () => {
  it('passes valid blocker_sla_mins_val inside [1, 60] minutes', () => {
    const res = verifyBlockerSlaMins({ subjectId: 'standups-100-a', measured: 30.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 60 and invalid inputs', () => {
    expect(verifyBlockerSlaMins({ subjectId: 'standups-100-b', measured: 74.75 }).passed).toBe(false);
    expect(() => verifyBlockerSlaMins({ subjectId: '', measured: 30.5 })).toThrow('subjectId');
    expect(() => verifyBlockerSlaMins({ subjectId: 'standups-100-c', measured: -3 })).toThrow('blocker_sla_mins_val');
  });
});
