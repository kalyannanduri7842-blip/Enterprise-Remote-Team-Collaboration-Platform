import { verifySubtaskGranularity } from '../../modules/sprint100/subtask-granularity';

describe('verifySubtaskGranularity', () => {
  it('passes valid subtask_granularity_val inside [1, 16] hours', () => {
    const res = verifySubtaskGranularity({ subjectId: 'sprints-100-a', measured: 8.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 16 and invalid inputs', () => {
    expect(verifySubtaskGranularity({ subjectId: 'sprints-100-b', measured: 20.0 }).passed).toBe(false);
    expect(() => verifySubtaskGranularity({ subjectId: '', measured: 8.5 })).toThrow('subjectId');
    expect(() => verifySubtaskGranularity({ subjectId: 'sprints-100-c', measured: -3 })).toThrow('subtask_granularity_val');
  });
});
