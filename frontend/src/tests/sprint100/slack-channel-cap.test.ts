import { verifySlackChannelCap } from '../../modules/sprint100/slack-channel-cap';

describe('verifySlackChannelCap', () => {
  it('passes valid slack_channel_cap_val inside [2, 24] channels', () => {
    const res = verifySlackChannelCap({ subjectId: 'focus-100-a', measured: 13.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 24 and invalid inputs', () => {
    expect(verifySlackChannelCap({ subjectId: 'focus-100-b', measured: 29.5 }).passed).toBe(false);
    expect(() => verifySlackChannelCap({ subjectId: '', measured: 13.0 })).toThrow('subjectId');
    expect(() => verifySlackChannelCap({ subjectId: 'focus-100-c', measured: -3 })).toThrow('slack_channel_cap_val');
  });
});
