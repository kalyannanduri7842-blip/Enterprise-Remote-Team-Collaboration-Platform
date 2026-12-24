import { checkOrphanedEpicRate } from '../../modules/sprint26/orphaned-epic-rate';

describe('checkOrphanedEpicRate', () => {
  it('passes valid orphaned_epic_rate_val readings within [75, 100] pct', () => {
    const res = checkOrphanedEpicRate({ targetId: 'okr-26-a', reading: 87.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkOrphanedEpicRate({ targetId: 'okr-26-b', reading: 106.25 }).passed).toBe(false);
    expect(() => checkOrphanedEpicRate({ targetId: '', reading: 87.5 })).toThrow('targetId');
    expect(() => checkOrphanedEpicRate({ targetId: 'okr-26-c', reading: -2 })).toThrow('orphaned_epic_rate_val');
  });
});
