export const reviewTagIds = [
  "tasty",
  "fresh_ingredients",
  "proper_packaging",
  "lots_of_options",
  "generous_servings",
  "attentive_service",
  "items_match_description",
  "tastes_bad",
  "ingredients_not_fresh",
  "poor_packaging",
  "few_options",
  "small_portion",
  "poor_service",
  "not_as_described",
  "missing_items",
  "wrong_items",
] as const;

export type ReviewTagId = (typeof reviewTagIds)[number];

const positiveTags: ReviewTagId[] = [
  "tasty",
  "fresh_ingredients",
  "proper_packaging",
  "lots_of_options",
  "generous_servings",
  "attentive_service",
  "items_match_description",
];

const negativeTags: ReviewTagId[] = [
  "tastes_bad",
  "ingredients_not_fresh",
  "poor_packaging",
  "few_options",
  "small_portion",
  "poor_service",
  "not_as_described",
  "missing_items",
  "wrong_items",
];

export function tagsForRating(rating: number): ReviewTagId[] {
  if (rating >= 4) {
    return positiveTags;
  }
  if (rating <= 2) {
    return negativeTags;
  }
  return [...positiveTags.slice(0, 4), ...negativeTags.slice(0, 4)];
}

export function isReviewTagId(value: string): value is ReviewTagId {
  return (reviewTagIds as readonly string[]).includes(value);
}

export function formatReviewCount(count: number): string {
  if (count < 100) {
    return String(count);
  }
  if (count < 500) {
    return "100+";
  }
  if (count < 1000) {
    return "500+";
  }
  if (count < 5000) {
    return "1000+";
  }
  return `${Math.floor(count / 1000)}000+`;
}

export function filledStarCount(average: number): number {
  return Math.max(0, Math.min(5, Math.round(average)));
}
