import { verifyMakerBlockStreak } from '../../modules/sprint100/maker-block-streak';

describe('verifyMakerBlockStreak', () => {
  it('passes valid maker_block_streak_val inside [3, 7] days_wk', () => {
    const res = verifyMakerBlockStreak({ subjectId: 'focus-100-a', measured: 5.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 7 and invalid inputs', () => {
    expect(verifyMakerBlockStreak({ subjectId: 'focus-100-b', measured: 11.0 }).passed).toBe(false);
    expect(() => verifyMakerBlockStreak({ subjectId: '', measured: 5.0 })).toThrow('subjectId');
    expect(() => verifyMakerBlockStreak({ subjectId: 'focus-100-c', measured: -3 })).toThrow('maker_block_streak_val');
  });
});
