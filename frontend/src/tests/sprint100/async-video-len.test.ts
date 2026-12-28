import { verifyAsyncVideoLen } from '../../modules/sprint100/async-video-len';

describe('verifyAsyncVideoLen', () => {
  it('passes valid async_video_len_val inside [1, 5] minutes', () => {
    const res = verifyAsyncVideoLen({ subjectId: 'timezone-100-a', measured: 3.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 5 and invalid inputs', () => {
    expect(verifyAsyncVideoLen({ subjectId: 'timezone-100-b', measured: 9.0 }).passed).toBe(false);
    expect(() => verifyAsyncVideoLen({ subjectId: '', measured: 3.0 })).toThrow('subjectId');
    expect(() => verifyAsyncVideoLen({ subjectId: 'timezone-100-c', measured: -3 })).toThrow('async_video_len_val');
  });
});
