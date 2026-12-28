export interface ZeroDropWsDeployParams {
  readonly subjectId: string;
  readonly measured: number;
  readonly deltaPct?: number;
}

export interface ZeroDropWsDeployReport {
  readonly subjectId: string;
  readonly normalizedValue: number;
  readonly passed: boolean;
  readonly ceilingMargin: number;
  readonly unit: 'seconds';
}

/**
 * Eliminates mid-huddle WebSocket disconnects.
 */
export function verifyZeroDropWsDeploy(params: ZeroDropWsDeployParams): ZeroDropWsDeployReport {
  if (!params.subjectId.trim()) {
    throw new Error('subjectId is required');
  }
  const delta = params.deltaPct ?? 0;
  if (!Number.isFinite(params.measured) || params.measured < 0 || !Number.isFinite(delta) || delta < -40) {
    throw new Error('Invalid zero_drop_ws_deploy_val measurement');
  }
  const normalizedValue = Number((params.measured * (1 + delta / 100)).toFixed(2));
  return {
    subjectId: params.subjectId.trim(),
    normalizedValue,
    passed: normalizedValue >= 15 && normalizedValue <= 60,
    ceilingMargin: Number((60 - normalizedValue).toFixed(2)),
    unit: 'seconds',
  };
}
