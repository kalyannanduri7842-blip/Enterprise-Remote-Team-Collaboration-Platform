import { checkChannelArchivalTtl } from '../../modules/sprint26/channel-archival-ttl';

describe('checkChannelArchivalTtl', () => {
  it('passes valid channel_archival_ttl_val readings within [0, 45] idle_days', () => {
    const res = checkChannelArchivalTtl({ targetId: 'chat-26-a', reading: 22.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 45 and validates bounds', () => {
    expect(checkChannelArchivalTtl({ targetId: 'chat-26-b', reading: 56.25 }).passed).toBe(false);
    expect(() => checkChannelArchivalTtl({ targetId: '', reading: 22.5 })).toThrow('targetId');
    expect(() => checkChannelArchivalTtl({ targetId: 'chat-26-c', reading: -2 })).toThrow('channel_archival_ttl_val');
  });
});
