import { checkMentorPairRatio } from '../../modules/sprint26/mentor-pair-ratio';

describe('checkMentorPairRatio', () => {
  it('passes valid mentor_pair_ratio_val readings within [1, 3] mentees', () => {
    const res = checkMentorPairRatio({ targetId: 'hiring-26-a', reading: 2.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 3 and validates bounds', () => {
    expect(checkMentorPairRatio({ targetId: 'hiring-26-b', reading: 7.0 }).passed).toBe(false);
    expect(() => checkMentorPairRatio({ targetId: '', reading: 2.0 })).toThrow('targetId');
    expect(() => checkMentorPairRatio({ targetId: 'hiring-26-c', reading: -2 })).toThrow('mentor_pair_ratio_val');
  });
});
