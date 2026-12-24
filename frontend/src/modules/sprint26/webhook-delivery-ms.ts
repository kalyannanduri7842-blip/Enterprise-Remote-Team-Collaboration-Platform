export interface WebhookDeliveryMsRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface WebhookDeliveryMsVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'ms';
}

/**
 * Monitors third-party bot sync delivery speed under 500ms.
 */
export function checkWebhookDeliveryMs(req: WebhookDeliveryMsRequest): WebhookDeliveryMsVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid webhook_delivery_ms_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 5 && adjustedValue <= 500,
    remainingBuffer: Number((500 - adjustedValue).toFixed(2)),
    unit: 'ms',
  };
}
