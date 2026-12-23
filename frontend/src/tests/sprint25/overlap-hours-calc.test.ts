import { evaluateOverlapHoursCalc } from '../../modules/sprint25/overlap-hours-calc';

describe('evaluateOverlapHoursCalc', () => {
  it('approves nominal overlap_hours_calc_score values inside [2, 8] hours', () => {
    const ok = evaluateOverlapHoursCalc({ entityKey: 'timezone-101', observedMetric: 5.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 8 and rejects negative inputs', () => {
    const over = evaluateOverlapHoursCalc({ entityKey: 'timezone-102', observedMetric: 13.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateOverlapHoursCalc({ entityKey: '', observedMetric: 5.0 })).toThrow('entityKey');
    expect(() => evaluateOverlapHoursCalc({ entityKey: 'timezone-103', observedMetric: -1 })).toThrow('overlap_hours_calc_score');
  });
});
