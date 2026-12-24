import { checkMentionFloodThrottle } from '../../modules/sprint26/mention-flood-throttle';

describe('checkMentionFloodThrottle', () => {
  it('passes valid mention_flood_throttle_val readings within [0, 5] blasts_wk', () => {
    const res = checkMentionFloodThrottle({ targetId: 'notify-26-a', reading: 2.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 5 and validates bounds', () => {
    expect(checkMentionFloodThrottle({ targetId: 'notify-26-b', reading: 9.0 }).passed).toBe(false);
    expect(() => checkMentionFloodThrottle({ targetId: '', reading: 2.5 })).toThrow('targetId');
    expect(() => checkMentionFloodThrottle({ targetId: 'notify-26-c', reading: -2 })).toThrow('mention_flood_throttle_val');
  });
});
