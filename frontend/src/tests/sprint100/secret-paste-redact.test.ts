import { verifySecretPasteRedact } from '../../modules/sprint100/secret-paste-redact';

describe('verifySecretPasteRedact', () => {
  it('passes valid secret_paste_redact_val inside [1, 50] ms', () => {
    const res = verifySecretPasteRedact({ subjectId: 'security-100-a', measured: 25.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 50 and invalid inputs', () => {
    expect(verifySecretPasteRedact({ subjectId: 'security-100-b', measured: 62.25 }).passed).toBe(false);
    expect(() => verifySecretPasteRedact({ subjectId: '', measured: 25.5 })).toThrow('subjectId');
    expect(() => verifySecretPasteRedact({ subjectId: 'security-100-c', measured: -3 })).toThrow('secret_paste_redact_val');
  });
});
