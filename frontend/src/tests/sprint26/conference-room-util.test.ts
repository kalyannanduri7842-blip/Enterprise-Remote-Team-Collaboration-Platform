import { checkConferenceRoomUtil } from '../../modules/sprint26/conference-room-util';

describe('checkConferenceRoomUtil', () => {
  it('passes valid conference_room_util_val readings within [1, 10] mins_wait', () => {
    const res = checkConferenceRoomUtil({ targetId: 'hybrid-26-a', reading: 5.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 10 and validates bounds', () => {
    expect(checkConferenceRoomUtil({ targetId: 'hybrid-26-b', reading: 14.0 }).passed).toBe(false);
    expect(() => checkConferenceRoomUtil({ targetId: '', reading: 5.5 })).toThrow('targetId');
    expect(() => checkConferenceRoomUtil({ targetId: 'hybrid-26-c', reading: -2 })).toThrow('conference_room_util_val');
  });
});
