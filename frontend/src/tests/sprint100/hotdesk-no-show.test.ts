import { verifyHotdeskNoShow } from '../../modules/sprint100/hotdesk-no-show';

describe('verifyHotdeskNoShow', () => {
  it('passes valid hotdesk_no_show_val inside [10, 90] minutes', () => {
    const res = verifyHotdeskNoShow({ subjectId: 'hybrid-100-a', measured: 50.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 90 and invalid inputs', () => {
    expect(verifyHotdeskNoShow({ subjectId: 'hybrid-100-b', measured: 110.0 }).passed).toBe(false);
    expect(() => verifyHotdeskNoShow({ subjectId: '', measured: 50.0 })).toThrow('subjectId');
    expect(() => verifyHotdeskNoShow({ subjectId: 'hybrid-100-c', measured: -3 })).toThrow('hotdesk_no_show_val');
  });
});
