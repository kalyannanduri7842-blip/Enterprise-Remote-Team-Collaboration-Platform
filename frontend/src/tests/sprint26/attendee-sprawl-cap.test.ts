import { checkAttendeeSprawlCap } from '../../modules/sprint26/attendee-sprawl-cap';

describe('checkAttendeeSprawlCap', () => {
  it('passes valid attendee_sprawl_cap_val readings within [2, 8] attendees', () => {
    const res = checkAttendeeSprawlCap({ targetId: 'meetings-26-a', reading: 5.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 8 and validates bounds', () => {
    expect(checkAttendeeSprawlCap({ targetId: 'meetings-26-b', reading: 12.0 }).passed).toBe(false);
    expect(() => checkAttendeeSprawlCap({ targetId: '', reading: 5.0 })).toThrow('targetId');
    expect(() => checkAttendeeSprawlCap({ targetId: 'meetings-26-c', reading: -2 })).toThrow('attendee_sprawl_cap_val');
  });
});
