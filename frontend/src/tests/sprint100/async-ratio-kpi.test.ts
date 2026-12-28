import { verifyAsyncRatioKpi } from '../../modules/sprint100/async-ratio-kpi';

describe('verifyAsyncRatioKpi', () => {
  it('passes valid async_ratio_kpi_val inside [70, 100] pct_async', () => {
    const res = verifyAsyncRatioKpi({ subjectId: 'analytics-100-a', measured: 85.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyAsyncRatioKpi({ subjectId: 'analytics-100-b', measured: 107.5 }).passed).toBe(false);
    expect(() => verifyAsyncRatioKpi({ subjectId: '', measured: 85.0 })).toThrow('subjectId');
    expect(() => verifyAsyncRatioKpi({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('async_ratio_kpi_val');
  });
});
