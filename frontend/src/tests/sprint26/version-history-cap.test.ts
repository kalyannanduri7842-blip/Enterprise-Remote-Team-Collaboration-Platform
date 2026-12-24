import { checkVersionHistoryCap } from '../../modules/sprint26/version-history-cap';

describe('checkVersionHistoryCap', () => {
  it('passes valid version_history_cap_val readings within [30, 500] revisions', () => {
    const res = checkVersionHistoryCap({ targetId: 'files-26-a', reading: 265.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 500 and validates bounds', () => {
    expect(checkVersionHistoryCap({ targetId: 'files-26-b', reading: 617.5 }).passed).toBe(false);
    expect(() => checkVersionHistoryCap({ targetId: '', reading: 265.0 })).toThrow('targetId');
    expect(() => checkVersionHistoryCap({ targetId: 'files-26-c', reading: -2 })).toThrow('version_history_cap_val');
  });
});
