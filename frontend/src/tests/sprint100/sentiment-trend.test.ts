import { verifySentimentTrend } from '../../modules/sprint100/sentiment-trend';

describe('verifySentimentTrend', () => {
  it('passes valid sentiment_trend_val inside [0, 15] pct_drop', () => {
    const res = verifySentimentTrend({ subjectId: 'retro-100-a', measured: 7.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 15 and invalid inputs', () => {
    expect(verifySentimentTrend({ subjectId: 'retro-100-b', measured: 19.0 }).passed).toBe(false);
    expect(() => verifySentimentTrend({ subjectId: '', measured: 7.5 })).toThrow('subjectId');
    expect(() => verifySentimentTrend({ subjectId: 'retro-100-c', measured: -3 })).toThrow('sentiment_trend_val');
  });
});
