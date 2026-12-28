import { verifyPtoSlackAutosnooze } from '../../modules/sprint100/pto-slack-autosnooze';

describe('verifyPtoSlackAutosnooze', () => {
  it('passes valid pto_slack_autosnooze_val inside [100, 100] pct', () => {
    const res = verifyPtoSlackAutosnooze({ subjectId: 'workload-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyPtoSlackAutosnooze({ subjectId: 'workload-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyPtoSlackAutosnooze({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyPtoSlackAutosnooze({ subjectId: 'workload-100-c', measured: -3 })).toThrow('pto_slack_autosnooze_val');
  });
});
