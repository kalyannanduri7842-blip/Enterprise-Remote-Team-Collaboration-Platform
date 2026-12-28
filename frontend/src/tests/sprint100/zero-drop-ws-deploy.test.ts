import { verifyZeroDropWsDeploy } from '../../modules/sprint100/zero-drop-ws-deploy';

describe('verifyZeroDropWsDeploy', () => {
  it('passes valid zero_drop_ws_deploy_val inside [15, 60] seconds', () => {
    const res = verifyZeroDropWsDeploy({ subjectId: 'devops-100-a', measured: 37.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 60 and invalid inputs', () => {
    expect(verifyZeroDropWsDeploy({ subjectId: 'devops-100-b', measured: 71.25 }).passed).toBe(false);
    expect(() => verifyZeroDropWsDeploy({ subjectId: '', measured: 37.5 })).toThrow('subjectId');
    expect(() => verifyZeroDropWsDeploy({ subjectId: 'devops-100-c', measured: -3 })).toThrow('zero_drop_ws_deploy_val');
  });
});
