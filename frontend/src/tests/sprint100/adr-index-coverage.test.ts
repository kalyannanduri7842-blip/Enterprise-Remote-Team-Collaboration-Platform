import { verifyAdrIndexCoverage } from '../../modules/sprint100/adr-index-coverage';

describe('verifyAdrIndexCoverage', () => {
  it('passes valid adr_index_coverage_val inside [90, 100] pct', () => {
    const res = verifyAdrIndexCoverage({ subjectId: 'docs-100-a', measured: 95.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyAdrIndexCoverage({ subjectId: 'docs-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyAdrIndexCoverage({ subjectId: '', measured: 95.0 })).toThrow('subjectId');
    expect(() => verifyAdrIndexCoverage({ subjectId: 'docs-100-c', measured: -3 })).toThrow('adr_index_coverage_val');
  });
});
