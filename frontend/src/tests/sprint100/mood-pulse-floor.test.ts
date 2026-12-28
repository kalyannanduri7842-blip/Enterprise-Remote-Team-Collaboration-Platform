import { verifyMoodPulseFloor } from '../../modules/sprint100/mood-pulse-floor';

describe('verifyMoodPulseFloor', () => {
  it('passes valid mood_pulse_floor_val inside [68, 100] pct_pulse', () => {
    const res = verifyMoodPulseFloor({ subjectId: 'standups-100-a', measured: 84.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyMoodPulseFloor({ subjectId: 'standups-100-b', measured: 108.0 }).passed).toBe(false);
    expect(() => verifyMoodPulseFloor({ subjectId: '', measured: 84.0 })).toThrow('subjectId');
    expect(() => verifyMoodPulseFloor({ subjectId: 'standups-100-c', measured: -3 })).toThrow('mood_pulse_floor_val');
  });
});
