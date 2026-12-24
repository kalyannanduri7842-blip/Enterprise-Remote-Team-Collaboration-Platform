import { checkActionItemClosure } from '../../modules/sprint26/action-item-closure';

describe('checkActionItemClosure', () => {
  it('passes valid action_item_closure_val readings within [75, 100] pct', () => {
    const res = checkActionItemClosure({ targetId: 'retro-26-a', reading: 87.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkActionItemClosure({ targetId: 'retro-26-b', reading: 106.25 }).passed).toBe(false);
    expect(() => checkActionItemClosure({ targetId: '', reading: 87.5 })).toThrow('targetId');
    expect(() => checkActionItemClosure({ targetId: 'retro-26-c', reading: -2 })).toThrow('action_item_closure_val');
  });
});
