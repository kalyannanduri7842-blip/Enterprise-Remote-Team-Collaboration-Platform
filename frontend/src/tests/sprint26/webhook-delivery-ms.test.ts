import { checkWebhookDeliveryMs } from '../../modules/sprint26/webhook-delivery-ms';

describe('checkWebhookDeliveryMs', () => {
  it('passes valid webhook_delivery_ms_val readings within [5, 500] ms', () => {
    const res = checkWebhookDeliveryMs({ targetId: 'api-26-a', reading: 252.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 500 and validates bounds', () => {
    expect(checkWebhookDeliveryMs({ targetId: 'api-26-b', reading: 623.75 }).passed).toBe(false);
    expect(() => checkWebhookDeliveryMs({ targetId: '', reading: 252.5 })).toThrow('targetId');
    expect(() => checkWebhookDeliveryMs({ targetId: 'api-26-c', reading: -2 })).toThrow('webhook_delivery_ms_val');
  });
});
