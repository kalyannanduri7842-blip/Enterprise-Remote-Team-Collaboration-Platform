import { verifyTransitAirHvac } from '../../modules/sprint100/transit-air-hvac';

describe('verifyTransitAirHvac', () => {
  it('passes valid transit_air_hvac_val inside [350, 950] ppm', () => {
    const res = verifyTransitAirHvac({ subjectId: 'hybrid-100-a', measured: 650.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 950 and invalid inputs', () => {
    expect(verifyTransitAirHvac({ subjectId: 'hybrid-100-b', measured: 1100.0 }).passed).toBe(false);
    expect(() => verifyTransitAirHvac({ subjectId: '', measured: 650.0 })).toThrow('subjectId');
    expect(() => verifyTransitAirHvac({ subjectId: 'hybrid-100-c', measured: -3 })).toThrow('transit_air_hvac_val');
  });
});
