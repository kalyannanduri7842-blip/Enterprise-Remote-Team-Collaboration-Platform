import { verifyPostmortemSlaD } from '../../modules/sprint100/postmortem-sla-d';

describe('verifyPostmortemSlaD', () => {
  it('passes valid postmortem_sla_d_val inside [1, 5] days', () => {
    const res = verifyPostmortemSlaD({ subjectId: 'oncall-100-a', measured: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5 and invalid inputs', () => {
    expect(verifyPostmortemSlaD({ subjectId: 'oncall-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyPostmortemSlaD({ subjectId: '', measured: 3.0 })).toThrow('subjectId');
    expect(() => verifyPostmortemSlaD({ subjectId: 'oncall-100-c', measured: -3 })).toThrow('postmortem_sla_d_val');
  });
});
