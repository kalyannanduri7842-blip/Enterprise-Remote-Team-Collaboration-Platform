import { evaluateAttachmentQuotaMb } from '../../modules/sprint25/attachment-quota-mb';

describe('evaluateAttachmentQuotaMb', () => {
  it('approves nominal attachment_quota_mb_score values inside [1, 50] MB', () => {
    const ok = evaluateAttachmentQuotaMb({ entityKey: 'files-101', observedMetric: 25.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 50 and rejects negative inputs', () => {
    const over = evaluateAttachmentQuotaMb({ entityKey: 'files-102', observedMetric: 62.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateAttachmentQuotaMb({ entityKey: '', observedMetric: 25.5 })).toThrow('entityKey');
    expect(() => evaluateAttachmentQuotaMb({ entityKey: 'files-103', observedMetric: -1 })).toThrow('attachment_quota_mb_score');
  });
});
