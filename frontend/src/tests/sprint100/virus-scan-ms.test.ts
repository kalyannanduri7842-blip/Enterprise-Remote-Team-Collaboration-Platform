import { verifyVirusScanMs } from '../../modules/sprint100/virus-scan-ms';

describe('verifyVirusScanMs', () => {
  it('passes valid virus_scan_ms_val inside [10, 400] ms', () => {
    const res = verifyVirusScanMs({ subjectId: 'files-100-a', measured: 205.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 400 and invalid inputs', () => {
    expect(verifyVirusScanMs({ subjectId: 'files-100-b', measured: 497.5 }).passed).toBe(false);
    expect(() => verifyVirusScanMs({ subjectId: '', measured: 205.0 })).toThrow('subjectId');
    expect(() => verifyVirusScanMs({ subjectId: 'files-100-c', measured: -3 })).toThrow('virus_scan_ms_val');
  });
});
