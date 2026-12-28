import { verifyBuddyCheckinFreq } from '../../modules/sprint100/buddy-checkin-freq';

describe('verifyBuddyCheckinFreq', () => {
  it('passes valid buddy_checkin_freq_val inside [3, 10] syncs', () => {
    const res = verifyBuddyCheckinFreq({ subjectId: 'hiring-100-a', measured: 6.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 10 and invalid inputs', () => {
    expect(verifyBuddyCheckinFreq({ subjectId: 'hiring-100-b', measured: 14.0 }).passed).toBe(false);
    expect(() => verifyBuddyCheckinFreq({ subjectId: '', measured: 6.5 })).toThrow('subjectId');
    expect(() => verifyBuddyCheckinFreq({ subjectId: 'hiring-100-c', measured: -3 })).toThrow('buddy_checkin_freq_val');
  });
});
