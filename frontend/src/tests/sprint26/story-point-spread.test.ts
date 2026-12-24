import { checkStoryPointSpread } from '../../modules/sprint26/story-point-spread';

describe('checkStoryPointSpread', () => {
  it('passes valid story_point_spread_val readings within [1, 8] pts', () => {
    const res = checkStoryPointSpread({ targetId: 'sprints-26-a', reading: 4.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 8 and validates bounds', () => {
    expect(checkStoryPointSpread({ targetId: 'sprints-26-b', reading: 12.0 }).passed).toBe(false);
    expect(() => checkStoryPointSpread({ targetId: '', reading: 4.5 })).toThrow('targetId');
    expect(() => checkStoryPointSpread({ targetId: 'sprints-26-c', reading: -2 })).toThrow('story_point_spread_val');
  });
});
