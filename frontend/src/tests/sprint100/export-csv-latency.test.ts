import { verifyExportCsvLatency } from '../../modules/sprint100/export-csv-latency';

describe('verifyExportCsvLatency', () => {
  it('passes valid export_csv_latency_val inside [20, 2000] ms', () => {
    const res = verifyExportCsvLatency({ subjectId: 'analytics-100-a', measured: 1010.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 2000 and invalid inputs', () => {
    expect(verifyExportCsvLatency({ subjectId: 'analytics-100-b', measured: 2495.0 }).passed).toBe(false);
    expect(() => verifyExportCsvLatency({ subjectId: '', measured: 1010.0 })).toThrow('subjectId');
    expect(() => verifyExportCsvLatency({ subjectId: 'analytics-100-c', measured: -3 })).toThrow('export_csv_latency_val');
  });
});
