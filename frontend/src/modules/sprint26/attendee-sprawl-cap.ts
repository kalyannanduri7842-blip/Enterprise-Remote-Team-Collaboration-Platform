export interface AttendeeSprawlCapRequest {
  readonly targetId: string;
  readonly reading: number;
  readonly adjustmentPct?: number;
}

export interface AttendeeSprawlCapVerdict {
  readonly targetId: string;
  readonly adjustedValue: number;
  readonly passed: boolean;
  readonly remainingBuffer: number;
  readonly unit: 'attendees';
}

/**
 * Flags working sessions exceeding 8 active participants.
 */
export function checkAttendeeSprawlCap(req: AttendeeSprawlCapRequest): AttendeeSprawlCapVerdict {
  if (!req.targetId.trim()) {
    throw new Error('targetId is required');
  }
  const adj = req.adjustmentPct ?? 0;
  if (!Number.isFinite(req.reading) || req.reading < 0 || !Number.isFinite(adj) || adj < -50) {
    throw new Error('Invalid attendee_sprawl_cap_val reading');
  }
  const adjustedValue = Number((req.reading * (1 + adj / 100)).toFixed(2));
  return {
    targetId: req.targetId.trim(),
    adjustedValue,
    passed: adjustedValue >= 2 && adjustedValue <= 8,
    remainingBuffer: Number((8 - adjustedValue).toFixed(2)),
    unit: 'attendees',
  };
}
