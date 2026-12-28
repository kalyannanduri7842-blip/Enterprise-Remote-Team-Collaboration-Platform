import { verifyHandoverOverlapM } from '../../modules/sprint100/handover-overlap-m';

describe('verifyHandoverOverlapM', () => {
  it('passes valid handover_overlap_m_val inside [90, 480] minutes', () => {
    const res = verifyHandoverOverlapM({ subjectId: 'timezone-100-a', measured: 285.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 480 and invalid inputs', () => {
    expect(verifyHandoverOverlapM({ subjectId: 'timezone-100-b', measured: 577.5 }).passed).toBe(false);
    expect(() => verifyHandoverOverlapM({ subjectId: '', measured: 285.0 })).toThrow('subjectId');
    expect(() => verifyHandoverOverlapM({ subjectId: 'timezone-100-c', measured: -3 })).toThrow('handover_overlap_m_val');
  });
});
