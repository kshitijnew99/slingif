/** Live-audit estimate used by /api/audit. Sales figure, not measured revenue. */
export function estimateLostRevenuePerMonth(reviewsCount: number, hasWebsite: boolean): number {
  const safeReviews =
    typeof reviewsCount === "number" && Number.isFinite(reviewsCount) && reviewsCount > 0
      ? Math.min(reviewsCount, 1_000_000)
      : 30;
  return Math.max(20000, safeReviews * 400 + (Boolean(hasWebsite) ? 0 : 30000));
}
