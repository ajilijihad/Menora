import type { ReviewTagId } from "@/lib/reviews/tags";

export type ReviewsCopy = {
  rateTitle: string;
  rateStore: string;
  lowRatingPrompt: string;
  midRatingPrompt: string;
  highRatingPrompt: string;
  feedbackPlaceholder: string;
  charsNeeded: string;
  anonymous: string;
  submit: string;
  submitting: string;
  rateOrder: string;
  alreadyRated: string;
  thanksTitle: string;
  thanksBody: string;
  backToOrders: string;
  likeItem: string;
  dislikeItem: string;
  ratingsReviews: string;
  ratingsCount: string;
  noReviews: string;
  anonymousName: string;
  liked: string;
  all: string;
  latest: string;
  goodReviews: string;
  badReviews: string;
  showRatings: string; 
  dashboardTitle: string;
  dashboardDescription: string;
  emptyDashboard: string;
  customer: string;
  rating: string;
  comment: string;
  date: string;
  pendingReview: string;
  visibleReview: string;
  showOnMenu: string;
  hideFromMenu: string;
  visibleCount: string;
  pendingCount: string;
  filterAll: string;
  filterVisible: string;
  filterHidden: string;
  tags: Record<ReviewTagId, string>;
  messages: {
    saved: string;
    save_failed: string;
    forbidden: string;
    not_found: string;
    auth_required: string;
    already_reviewed: string;
    order_not_completed: string;
    rating_invalid: string;
    body_short: string;
    shown: string;
    hidden: string;
    ratings_on: string;
    ratings_off: string;
  };
};

const tagsEn: ReviewsCopy["tags"] = {
  tasty: "Tasty",
  fresh_ingredients: "Fresh ingredients",
  proper_packaging: "Proper packaging",
  lots_of_options: "Lots of options",
  generous_servings: "Generous servings",
  attentive_service: "Attentive service",
  items_match_description: "Items match description",
  tastes_bad: "Tastes bad",
  ingredients_not_fresh: "Ingredients not fresh",
  poor_packaging: "Poor packaging",
  few_options: "Few options",
  small_portion: "Small portion",
  poor_service: "Poor service",
  not_as_described: "Not as described",
  missing_items: "Missing items",
  wrong_items: "Wrong items",
};

const tagsAr: ReviewsCopy["tags"] = {
  tasty: "لذيذ",
  fresh_ingredients: "مكونات طازجة",
  proper_packaging: "تغليف ممتاز",
  lots_of_options: "خيارات كثيرة",
  generous_servings: "كمية سخية",
  attentive_service: "خدمة ممتازة",
  items_match_description: "يطابق الوصف",
  tastes_bad: "طعم سيئ",
  ingredients_not_fresh: "مكونات غير طازجة",
  poor_packaging: "تغليف سيئ",
  few_options: "خيارات قليلة",
  small_portion: "كمية قليلة",
  poor_service: "خدمة سيئة",
  not_as_described: "لا يطابق الوصف",
  missing_items: "نواقص في الطلب",
  wrong_items: "أصناف خاطئة",
};

export const reviewsCopyEn: ReviewsCopy = {
  rateTitle: "Rate the store",
  rateStore: "Rate the store",
  lowRatingPrompt: "We're sorry. What didn't you like?",
  midRatingPrompt: "Thanks. What could be better?",
  highRatingPrompt: "Great! What did you like?",
  feedbackPlaceholder: "Your feedback will help us improve",
  charsNeeded: "{count} more characters needed",
  anonymous: "Anonymous",
  submit: "Submit",
  submitting: "Submitting…",
  rateOrder: "Rate order",
  alreadyRated: "Rated",
  thanksTitle: "Thanks for your rating",
  thanksBody: "Your review was sent to the restaurant. It appears on the menu after they approve it.",
  backToOrders: "Back to orders",
  likeItem: "Liked",
  dislikeItem: "Disliked",
  ratingsReviews: "Ratings & reviews",
  ratingsCount: "{count} Ratings",
  noReviews: "No reviews yet.",
  anonymousName: "Anonymous",
  liked: "Liked:",
  all: "All",
  latest: "Latest",
  goodReviews: "Good reviews",
  badReviews: "Bad reviews",
  showRatings: "Show ratings on menu", 
  dashboardTitle: "Ratings",
  dashboardDescription: "Customer reviews after completed orders. Approve a review to show it on your menu.",
  emptyDashboard: "No ratings yet.",
  customer: "Customer",
  rating: "Rating",
  comment: "Comment",
  date: "Date",
  pendingReview: "Pending",
  visibleReview: "Visible on menu",
  showOnMenu: "Show on menu",
  hideFromMenu: "Hide from menu",
  visibleCount: "{count} visible",
  pendingCount: "{count} pending",
  filterAll: "All",
  filterVisible: "Shown",
  filterHidden: "Hidden",
  tags: tagsEn,
  messages: {
    saved: "Rating submitted.",
    save_failed: "Could not save the rating.",
    forbidden: "You cannot rate this order.",
    not_found: "Order not found.",
    auth_required: "Sign in to rate this order.",
    already_reviewed: "You already rated this order.",
    order_not_completed: "You can only rate completed orders.",
    rating_invalid: "Choose a rating from 1 to 5 stars.",
    body_short: "Please write a bit more feedback.",
    shown: "Review is now visible on the menu.",
    hidden: "Review is hidden from the menu.",
    ratings_on: "Ratings are shown on the menu.",
    ratings_off: "Ratings are hidden from the menu.",
  },
};

export const reviewsCopyAr: ReviewsCopy = {
  rateTitle: "قيّم المتجر",
  rateStore: "قيّم المتجر",
  lowRatingPrompt: "نأسف لذلك. ما الذي لم يعجبك؟",
  midRatingPrompt: "شكرًا. ما الذي يمكن تحسينه؟",
  highRatingPrompt: "رائع! ما الذي أعجبك؟",
  feedbackPlaceholder: "ملاحظاتك تساعدنا على التحسين",
  charsNeeded: "يلزم {count} أحرف إضافية",
  anonymous: "مجهول",
  submit: "إرسال",
  submitting: "جارٍ الإرسال…",
  rateOrder: "قيّم الطلب",
  alreadyRated: "تم التقييم",
  thanksTitle: "شكرًا على تقييمك",
  thanksBody: "تم إرسال تقييمك للمطعم. يظهر في المنيو بعد موافقتهم عليه.",
  backToOrders: "العودة للطلبات",
  likeItem: "أعجبني",
  dislikeItem: "لم يعجبني",
  ratingsReviews: "التقييمات والمراجعات",
  ratingsCount: "{count} تقييم",
  noReviews: "لا توجد تقييمات بعد.",
  anonymousName: "مجهول",
  liked: "أعجبه:",
  all: "الكل",
  latest: "الأحدث",
  goodReviews: "تقييمات جيدة",
  badReviews: "تقييمات سيئة",
  showRatings: "إظهار التقييمات في المنيو", 
  dashboardTitle: "التقييمات",
  dashboardDescription: "مراجعات العملاء بعد اكتمال الطلبات. وافق على التقييم ليظهر في المنيو.",
  emptyDashboard: "لا توجد تقييمات بعد.",
  customer: "العميل",
  rating: "التقييم",
  comment: "التعليق",
  date: "التاريخ",
  pendingReview: "بانتظار الموافقة",
  visibleReview: "ظاهر في المنيو",
  showOnMenu: "إظهار في المنيو",
  hideFromMenu: "إخفاء من المنيو",
  visibleCount: "{count} ظاهر",
  pendingCount: "{count} بانتظار الموافقة",
  filterAll: "الكل",
  filterVisible: "ظاهرة",
  filterHidden: "مخفية",
  tags: tagsAr,
  messages: {
    saved: "تم إرسال التقييم.",
    save_failed: "تعذّر حفظ التقييم.",
    forbidden: "لا يمكنك تقييم هذا الطلب.",
    not_found: "الطلب غير موجود.",
    auth_required: "سجّل الدخول لتقييم الطلب.",
    already_reviewed: "قيّمت هذا الطلب مسبقًا.",
    order_not_completed: "يمكن تقييم الطلبات المكتملة فقط.",
    rating_invalid: "اختر تقييمًا من 1 إلى 5 نجوم.",
    body_short: "اكتب ملاحظات أطول قليلًا.",
    shown: "التقييم ظاهر الآن في المنيو.",
    hidden: "تم إخفاء التقييم من المنيو.",
    ratings_on: "التقييمات ظاهرة في المنيو.",
    ratings_off: "التقييمات مخفية من المنيو.",
  },
};
