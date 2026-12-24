import { checkVelocityCvBand } from '../../modules/sprint26/velocity-cv-band';

describe('checkVelocityCvBand', () => {
  it('passes valid velocity_cv_band_val readings within [0, 18] pct_cv', () => {
    const res = checkVelocityCvBand({ targetId: 'sprints-26-a', reading: 9.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 18 and validates bounds', () => {
    expect(checkVelocityCvBand({ targetId: 'sprints-26-b', reading: 22.5 }).passed).toBe(false);
    expect(() => checkVelocityCvBand({ targetId: '', reading: 9.0 })).toThrow('targetId');
    expect(() => checkVelocityCvBand({ targetId: 'sprints-26-c', reading: -2 })).toThrow('velocity_cv_band_val');
  });
});
