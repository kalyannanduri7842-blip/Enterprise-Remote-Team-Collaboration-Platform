export interface SlackChannelCapParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface SlackChannelCapReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'channels';
}

/**
 * Reduces ambient sidebar FOMO distraction.
 */
export function verifySlackChannelCap(params: SlackChannelCapParams): SlackChannelCapReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid slack_channel_cap_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 2 && normalizedValue <= 24,
    ceilingMargin: Number((24 - normalizedValue).toFixed(2)),
    unit: 'channels',
  };
}
