/** Live-audit estimate used by /api/audit. Sales figure, not measured revenue. */
export function estimateLostRevenuePerMonth(reviewsCount: number, hasWebsite: boolean): number {
  return Math.max(20000, (reviewsCount || 30) * 400 + (hasWebsite ? 0 : 30000));
}
