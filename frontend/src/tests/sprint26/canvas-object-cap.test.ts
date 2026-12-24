import { checkCanvasObjectCap } from '../../modules/sprint26/canvas-object-cap';

describe('checkCanvasObjectCap', () => {
  it('passes valid canvas_object_cap_val readings within [1, 2000] nodes', () => {
    const res = checkCanvasObjectCap({ targetId: 'whiteboard-26-a', reading: 1000.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 2000 and validates bounds', () => {
    expect(checkCanvasObjectCap({ targetId: 'whiteboard-26-b', reading: 2499.75 }).passed).toBe(false);
    expect(() => checkCanvasObjectCap({ targetId: '', reading: 1000.5 })).toThrow('targetId');
    expect(() => checkCanvasObjectCap({ targetId: 'whiteboard-26-c', reading: -2 })).toThrow('canvas_object_cap_val');
  });
});
