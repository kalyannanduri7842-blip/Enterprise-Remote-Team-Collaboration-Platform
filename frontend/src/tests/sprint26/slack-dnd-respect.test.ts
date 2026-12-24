import { checkSlackDndRespect } from '../../modules/sprint26/slack-dnd-respect';

describe('checkSlackDndRespect', () => {
  it('passes valid slack_dnd_respect_val readings within [90, 100] pct', () => {
    const res = checkSlackDndRespect({ targetId: 'focus-26-a', reading: 95.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkSlackDndRespect({ targetId: 'focus-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkSlackDndRespect({ targetId: '', reading: 95.0 })).toThrow('targetId');
    expect(() => checkSlackDndRespect({ targetId: 'focus-26-c', reading: -2 })).toThrow('slack_dnd_respect_val');
  });
});
