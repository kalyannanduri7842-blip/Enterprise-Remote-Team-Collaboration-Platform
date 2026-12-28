import { verifyCameraFatigueCap } from '../../modules/sprint100/camera-fatigue-cap';

describe('verifyCameraFatigueCap', () => {
  it('passes valid camera_fatigue_cap_val inside [0, 4] hours', () => {
    const res = verifyCameraFatigueCap({ subjectId: 'meetings-100-a', measured: 2.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4 and invalid inputs', () => {
    expect(verifyCameraFatigueCap({ subjectId: 'meetings-100-b', measured: 8.0 }).passed).toBe(false);
    expect(() => verifyCameraFatigueCap({ subjectId: '', measured: 2.0 })).toThrow('subjectId');
    expect(() => verifyCameraFatigueCap({ subjectId: 'meetings-100-c', measured: -3 })).toThrow('camera_fatigue_cap_val');
  });
});
