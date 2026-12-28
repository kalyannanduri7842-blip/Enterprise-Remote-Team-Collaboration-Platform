import { verifyQueueStarvationH } from '../../modules/sprint100/queue-starvation-h';

describe('verifyQueueStarvationH', () => {
  it('passes valid queue_starvation_h_val inside [0, 16] hours', () => {
    const res = verifyQueueStarvationH({ subjectId: 'reviews-100-a', measured: 8.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 16 and invalid inputs', () => {
    expect(verifyQueueStarvationH({ subjectId: 'reviews-100-b', measured: 20.0 }).passed).toBe(false);
    expect(() => verifyQueueStarvationH({ subjectId: '', measured: 8.0 })).toThrow('subjectId');
    expect(() => verifyQueueStarvationH({ subjectId: 'reviews-100-c', measured: -3 })).toThrow('queue_starvation_h_val');
  });
});
