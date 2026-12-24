export interface ConferenceRoomUtilRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface ConferenceRoomUtilVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'mins_wait';
}

/**
 * Releases booked rooms cleanly after 10m no-check-in.
 */
export function checkConferenceRoomUtil(req: ConferenceRoomUtilRequest): ConferenceRoomUtilVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid conference_room_util_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 1 && adjustedValue <= 10,
    remainingBuffer: Number((10 - adjustedValue).toFixed(2)),
    unit: 'mins_wait',
  };
}
