/** Distinct customers, matching the previous Set count of order customer ids. */
export function distinctCustomerCount(customerIds: Array<string | null | undefined>): number {
  return new Set(customerIds).size;
}

export function todayOrderStats(rows: Array<{ total_cents: number | null; status: string }>): {
  ordersToday: number;
  revenueTodayCents: number;
} {
  const kept = rows.filter((row) => row.status !== "cancelled");
  return {
    ordersToday: kept.length,
    revenueTodayCents: kept.reduce((sum, row) => sum + (row.total_cents ?? 0), 0),
  };
}

export function reviewStats(ratings: number[]): { reviewCount: number; averageRating: number | null } {
  return {
    reviewCount: ratings.length,
    averageRating:
      ratings.length > 0
        ? Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10
        : null,
  };
}

export function reviewStatsFromSum(reviewCount: number, ratingSum: number): {
  reviewCount: number;
  averageRating: number | null;
} {
  return {
    reviewCount,
    averageRating: reviewCount > 0 ? Math.round((ratingSum / reviewCount) * 10) / 10 : null,
  };
}
