import { evaluateQuietHoursShield } from '../../modules/sprint25/quiet-hours-shield';

describe('evaluateQuietHoursShield', () => {
  it('approves nominal quiet_hours_shield_score values inside [8, 16] quiet_hrs', () => {
    const ok = evaluateQuietHoursShield({ entityKey: 'timezone-101', observedMetric: 12.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 16 and rejects negative inputs', () => {
    const over = evaluateQuietHoursShield({ entityKey: 'timezone-102', observedMetric: 21.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateQuietHoursShield({ entityKey: '', observedMetric: 12.0 })).toThrow('entityKey');
    expect(() => evaluateQuietHoursShield({ entityKey: 'timezone-103', observedMetric: -1 })).toThrow('quiet_hours_shield_score');
  });
});
