import { checkNoMeetingWedPct } from '../../modules/sprint26/no-meeting-wed-pct';

describe('checkNoMeetingWedPct', () => {
  it('passes valid no_meeting_wed_pct_val readings within [80, 100] pct', () => {
    const res = checkNoMeetingWedPct({ targetId: 'meetings-26-a', reading: 90.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkNoMeetingWedPct({ targetId: 'meetings-26-b', reading: 105.0 }).passed).toBe(false);
    expect(() => checkNoMeetingWedPct({ targetId: '', reading: 90.0 })).toThrow('targetId');
    expect(() => checkNoMeetingWedPct({ targetId: 'meetings-26-c', reading: -2 })).toThrow('no_meeting_wed_pct_val');
  });
});
