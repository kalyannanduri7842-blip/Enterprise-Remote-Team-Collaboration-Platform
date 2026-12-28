import { verifyGraphqlDepthCap } from '../../modules/sprint100/graphql-depth-cap';

describe('verifyGraphqlDepthCap', () => {
  it('passes valid graphql_depth_cap_val inside [1, 7] depth', () => {
    const res = verifyGraphqlDepthCap({ subjectId: 'api-100-a', measured: 4.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 7 and invalid inputs', () => {
    expect(verifyGraphqlDepthCap({ subjectId: 'api-100-b', measured: 11.0 }).passed).toBe(false);
    expect(() => verifyGraphqlDepthCap({ subjectId: '', measured: 4.0 })).toThrow('subjectId');
    expect(() => verifyGraphqlDepthCap({ subjectId: 'api-100-c', measured: -3 })).toThrow('graphql_depth_cap_val');
  });
});
