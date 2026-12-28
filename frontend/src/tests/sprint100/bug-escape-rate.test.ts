import { verifyBugEscapeRate } from '../../modules/sprint100/bug-escape-rate';

describe('verifyBugEscapeRate', () => {
  it('passes valid bug_escape_rate_val inside [0, 3] bugs', () => {
    const res = verifyBugEscapeRate({ subjectId: 'sprints-100-a', measured: 1.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 3 and invalid inputs', () => {
    expect(verifyBugEscapeRate({ subjectId: 'sprints-100-b', measured: 7.0 }).passed).toBe(false);
    expect(() => verifyBugEscapeRate({ subjectId: '', measured: 1.5 })).toThrow('subjectId');
    expect(() => verifyBugEscapeRate({ subjectId: 'sprints-100-c', measured: -3 })).toThrow('bug_escape_rate_val');
  });
});
