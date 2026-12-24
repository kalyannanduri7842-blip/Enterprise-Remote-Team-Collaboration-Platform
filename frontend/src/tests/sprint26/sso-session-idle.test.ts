import { checkSsoSessionIdle } from '../../modules/sprint26/sso-session-idle';

describe('checkSsoSessionIdle', () => {
  it('passes valid sso_session_idle_val readings within [15, 60] minutes', () => {
    const res = checkSsoSessionIdle({ targetId: 'security-26-a', reading: 37.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 60 and validates bounds', () => {
    expect(checkSsoSessionIdle({ targetId: 'security-26-b', reading: 71.25 }).passed).toBe(false);
    expect(() => checkSsoSessionIdle({ targetId: '', reading: 37.5 })).toThrow('targetId');
    expect(() => checkSsoSessionIdle({ targetId: 'security-26-c', reading: -2 })).toThrow('sso_session_idle_val');
  });
});
