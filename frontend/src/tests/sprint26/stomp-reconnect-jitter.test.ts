import { checkStompReconnectJitter } from '../../modules/sprint26/stomp-reconnect-jitter';

describe('checkStompReconnectJitter', () => {
  it('passes valid stomp_reconnect_jitter_val readings within [100, 5000] ms_max', () => {
    const res = checkStompReconnectJitter({ targetId: 'devops-26-a', reading: 2550.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 5000 and validates bounds', () => {
    expect(checkStompReconnectJitter({ targetId: 'devops-26-b', reading: 6225.0 }).passed).toBe(false);
    expect(() => checkStompReconnectJitter({ targetId: '', reading: 2550.0 })).toThrow('targetId');
    expect(() => checkStompReconnectJitter({ targetId: 'devops-26-c', reading: -2 })).toThrow('stomp_reconnect_jitter_val');
  });
});
