import { evaluateIncidentHandoffAck } from '../../modules/sprint25/incident-handoff-ack';

describe('evaluateIncidentHandoffAck', () => {
  it('approves nominal incident_handoff_ack_score values inside [1, 15] minutes', () => {
    const ok = evaluateIncidentHandoffAck({ entityKey: 'oncall-101', observedMetric: 8.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 15 and rejects negative inputs', () => {
    const over = evaluateIncidentHandoffAck({ entityKey: 'oncall-102', observedMetric: 20.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateIncidentHandoffAck({ entityKey: '', observedMetric: 8.0 })).toThrow('entityKey');
    expect(() => evaluateIncidentHandoffAck({ entityKey: 'oncall-103', observedMetric: -1 })).toThrow('incident_handoff_ack_score');
  });
});
