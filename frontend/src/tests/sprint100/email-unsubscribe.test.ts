import { verifyEmailUnsubscribe } from '../../modules/sprint100/email-unsubscribe';

describe('verifyEmailUnsubscribe', () => {
  it('passes valid email_unsubscribe_val inside [5, 100] ms', () => {
    const res = verifyEmailUnsubscribe({ subjectId: 'notify-100-a', measured: 52.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyEmailUnsubscribe({ subjectId: 'notify-100-b', measured: 123.75 }).passed).toBe(false);
    expect(() => verifyEmailUnsubscribe({ subjectId: '', measured: 52.5 })).toThrow('subjectId');
    expect(() => verifyEmailUnsubscribe({ subjectId: 'notify-100-c', measured: -3 })).toThrow('email_unsubscribe_val');
  });
});
