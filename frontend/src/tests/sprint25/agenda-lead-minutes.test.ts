import { evaluateAgendaLeadMinutes } from '../../modules/sprint25/agenda-lead-minutes';

describe('evaluateAgendaLeadMinutes', () => {
  it('approves nominal agenda_lead_minutes_score values inside [30, 1440] mins_prior', () => {
    const ok = evaluateAgendaLeadMinutes({ entityKey: 'meetings-101', observedMetric: 735.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 1440 and rejects negative inputs', () => {
    const over = evaluateAgendaLeadMinutes({ entityKey: 'meetings-102', observedMetric: 1792.5 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateAgendaLeadMinutes({ entityKey: '', observedMetric: 735.0 })).toThrow('entityKey');
    expect(() => evaluateAgendaLeadMinutes({ entityKey: 'meetings-103', observedMetric: -1 })).toThrow('agenda_lead_minutes_score');
  });
});
