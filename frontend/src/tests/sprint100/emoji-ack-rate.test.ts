import { verifyEmojiAckRate } from '../../modules/sprint100/emoji-ack-rate';

describe('verifyEmojiAckRate', () => {
  it('passes valid emoji_ack_rate_val inside [85, 100] pct', () => {
    const res = verifyEmojiAckRate({ subjectId: 'chat-100-a', measured: 92.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyEmojiAckRate({ subjectId: 'chat-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyEmojiAckRate({ subjectId: '', measured: 92.5 })).toThrow('subjectId');
    expect(() => verifyEmojiAckRate({ subjectId: 'chat-100-c', measured: -3 })).toThrow('emoji_ack_rate_val');
  });
});
