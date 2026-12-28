import { verifyKudosShoutoutN } from '../../modules/sprint100/kudos-shoutout-n';

describe('verifyKudosShoutoutN', () => {
  it('passes valid kudos_shoutout_n_val inside [5, 100] kudos', () => {
    const res = verifyKudosShoutoutN({ subjectId: 'retro-100-a', measured: 52.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyKudosShoutoutN({ subjectId: 'retro-100-b', measured: 123.75 }).passed).toBe(false);
    expect(() => verifyKudosShoutoutN({ subjectId: '', measured: 52.5 })).toThrow('subjectId');
    expect(() => verifyKudosShoutoutN({ subjectId: 'retro-100-c', measured: -3 })).toThrow('kudos_shoutout_n_val');
  });
});
