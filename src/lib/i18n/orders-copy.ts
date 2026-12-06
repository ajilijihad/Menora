import type { OrderMessageCode, OrderStatus } from "@/lib/orders/schema";

export type OrdersCopy = {
  title: string;
  settingsTitle: string;
  settingsDescription: string;
  ordersNav: string;
  emptyTitle: string;
  emptyDescription: string;
  pendingEmpty: string;
  enableOrdering: string;
  enableOrderingHint: string;
  enableDelivery: string;
  enableDeliveryHint: string;
  enableDineIn: string;
  enableDineInHint: string;
  enableReservation: string;
  enableReservationHint: string;
  reservationMaxDuration: string;
  reservationMaxDurationHint: string;
  deliveryFee: string;
  freeDeliveryMin: string;
  freeDeliveryHint: string;
  deliveryEta: string;
  deliveryEtaHint: string;
  showRatings: string; 
  saveSettings: string;
  status: Record<OrderStatus, string>;
  fulfillmentDelivery: string;
  fulfillmentDineIn: string;
  fulfillmentTakeaway: string;
  tableNumber: string;
  customer: string;
  items: string;
  subtotal: string;
  delivery: string;
  total: string;
  note: string;
  address: string;
  cash: string;
  updateStatus: string;
  orderCode: string;
  placedAt: string;
  openOrder: string;
  closeOrder: string;
  previousPage: string;
  nextPage: string;
  pageOf: string;
  showingOrders: string;
  backToOrders: string;
  gateTitle: string;
  gateBrowse: string;
  gateBrowseHint: string;
  gateOrder: string;
  gateOrderHint: string;
  gateReserve: string;
  gateReserveHint: string;
  gateReserveNoPhone: string;
  gateServiceUnavailable: string;
  checkout: string;
  checkoutSubtitle: string;
  placeOrder: string;
  placing: string;
  chooseFulfillment: string;
  fulfillmentDineInHint: string;
  fulfillmentDeliveryHint: string;
  tableNumberPlaceholder: string;
  selectTable: string;
  selectTablePlaceholder: string;
  noActiveTables: string;
  tableOccupied: string;
  tableSeats: string;
  stayDuration: string;
  stayDurationHint: string;
  durationOption: string;
  durationShort: string;
  noteOptional: string;
  notePlaceholder: string;
  orderSummary: string;
  paymentMethod: string;
  selectAddress: string;
  addAddress: string;
  addressLabel: string;
  addressLine: string;
  addressNotes: string;
  setDefault: string;
  saveAddress: string;
  deleteAddress: string;
  myOrders: string;
  orderDetails: string;
  myAddresses: string;
  accountTitle: string;
  noAddresses: string;
  orderPlaced: string;
  orderPlacedBody: string;
  trackOrderReceived: string;
  trackOrderConfirmed: string;
  trackOrderPreparing: string;
  trackCourierToStore: string;
  trackReadyPickup: string;
  trackViewOrder: string;
  trackMoreOrders: string;
  trackHideOrders: string;
  trackCloseBar: string;
  trackShowBar: string;
  freeDeliveryApplied: string;
  loginToOrder: string;
  browseOnly: string;
  customerLoginTitle: string;
  customerLoginBody: string;
  customerRegisterTitle: string;
  customerRegisterBody: string;
  customerBackToMenu: string;
  customerSubmitLogin: string;
  customerSubmitRegister: string;
  customerNoAccount: string;
  customerHasAccount: string;
  navHome: string;
  navOrders: string;
  navAccount: string;
  orderAgain: string;
  itemsCount: string;
  completionTime: string;
  languageLabel: string;
  signOut: string;
  recentRestaurants: string;
  homeEmptyTitle: string;
  homeEmptyBody: string;
  openMenu: string;
  cartTitle: string;
  cartItemsBadge: string;
  clearCart: string;
  couponPrompt: string;
  couponAdd: string;
  couponApply: string;
  couponRemove: string;
  couponPlaceholder: string;
  couponApplied: string;
  discount: string;
  completeOrder: string;
  couponsTitle: string;
  couponsDescription: string;
  couponCode: string;
  couponType: string;
  couponTypePercent: string;
  couponTypeFixed: string;
  couponValue: string;
  couponMinSubtotal: string;
  couponMaxDiscount: string;
  couponMaxUses: string;
  couponActive: string;
  couponCreate: string;
  couponEmpty: string;
  couponUses: string;
  couponDisable: string;
  couponEnable: string;
  couponDelete: string;
  messages: Record<OrderMessageCode, string>;
};

const statusesEn: Record<OrderStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

const statusesAr: Record<OrderStatus, string> = {
  pending: "قيد الانتظار",
  accepted: "مقبول",
  preparing: "قيد التحضير",
  ready: "جاهز",
  completed: "مكتمل",
  cancelled: "ملغى",
};

const messagesEn: Record<OrderMessageCode, string> = {
  saved: "Saved.",
  save_failed: "Could not save. Try again.",
  not_found: "Not found.",
  forbidden: "You do not have access.",
  unconfigured: "Ordering is not configured in this environment.",
  rate_limited: "Too many requests. Wait a moment.",
  ordering_disabled: "Online ordering is turned off for this menu.",
  fulfillment_invalid: "Choose a valid order type.",
  table_required: "Select a table.",
  table_inactive: "That table is no longer available. Choose another.",
  table_occupied: "That table is occupied. Choose another.",
  duration_invalid: "Choose a valid stay duration.",
  address_required: "Choose a delivery address.",
  address_invalid: "Check the address details.",
  cart_empty: "Your cart is empty.",
  cart_invalid: "Some cart items are no longer valid.",
  fee_invalid: "Check the delivery fee values.",
  status_invalid: "That status is not allowed.",
  auth_required: "Sign in to place an order.",
  coupon_invalid: "That coupon code is not valid.",
  coupon_taken: "That coupon code already exists.",
  status_conflict: "That status change is not allowed.",
};

const messagesAr: Record<OrderMessageCode, string> = {
  saved: "تم الحفظ.",
  save_failed: "تعذر الحفظ. حاول مرة أخرى.",
  not_found: "غير موجود.",
  forbidden: "ليس لديك صلاحية.",
  unconfigured: "الطلبات غير مهيأة في هذه البيئة.",
  rate_limited: "طلبات كثيرة. انتظر قليلاً.",
  ordering_disabled: "الطلب أونلاين متوقف لهذه القائمة.",
  fulfillment_invalid: "اختر نوع طلب صحيح.",
  table_required: "اختر طاولة.",
  table_inactive: "هذه الطاولة لم تعد متاحة. اختر طاولة أخرى.",
  table_occupied: "هذه الطاولة مشغولة. اختر طاولة أخرى.",
  duration_invalid: "اختر مدة جلوس صحيحة.",
  address_required: "اختر عنوان التوصيل.",
  address_invalid: "راجع بيانات العنوان.",
  cart_empty: "سلتك فارغة.",
  cart_invalid: "بعض عناصر السلة لم تعد صالحة.",
  fee_invalid: "راجع قيم رسوم التوصيل.",
  status_invalid: "هذه الحالة غير مسموحة.",
  auth_required: "سجّل الدخول لإتمام الطلب.",
  coupon_invalid: "رمز الكوبون غير صالح.",
  coupon_taken: "رمز الكوبون مستخدم مسبقاً.",
  status_conflict: "تغيير الحالة غير مسموح.",
};

export const ordersCopyEn: OrdersCopy = {
  title: "Orders",
  settingsTitle: "Ordering Settings",
  settingsDescription: "Turn on online ordering and set delivery fees for your restaurant.",
  ordersNav: "Orders",
  emptyTitle: "No orders yet",
  emptyDescription: "When customers place orders from your menu, they appear here.",
  pendingEmpty: "No pending orders.",
  enableOrdering: "Enable Online Ordering",
  enableOrderingHint: "Let customers place orders from your public menu.",
  enableDelivery: "Allow Delivery",
  enableDeliveryHint: "Offer delivery with optional fees and free threshold.",
  enableDineIn: "Allow Order from Restaurant",
  enableDineInHint: "Accept dine-in / table orders from the menu.",
  enableReservation: "Allow Table Reservation",
  enableReservationHint: "Let customers book a table from the public menu.",
  reservationMaxDuration: "Max reservation duration",
  reservationMaxDurationHint: "Longest stay a customer can select when booking.",
  deliveryFee: "Delivery Fee",
  freeDeliveryMin: "Free Delivery From",
  freeDeliveryHint: "Optional. Leave empty to never waive the fee.",
  deliveryEta: "Expected delivery time",
  deliveryEtaHint: "Minutes shown on the public menu (5–180). Leave empty to hide.",
  showRatings: "Show ratings on menu", 
  saveSettings: "Save Ordering Settings",
  status: statusesEn,
  fulfillmentDelivery: "Delivery",
  fulfillmentDineIn: "Dine in",
  fulfillmentTakeaway: "Take away",
  tableNumber: "Table number",
  customer: "Customer",
  items: "Items",
  subtotal: "Subtotal",
  delivery: "Delivery",
  total: "Total",
  note: "Note",
  address: "Address",
  cash: "Cash",
  updateStatus: "Update status",
  orderCode: "Order",
  placedAt: "Placed",
  openOrder: "View",
  closeOrder: "Close",
  previousPage: "Previous",
  nextPage: "Next",
  pageOf: "Page {page} of {total}",
  showingOrders: "Showing {from}–{to} of {total}",
  backToOrders: "Back to orders",
  gateTitle: "How do you want to use this menu?",
  gateBrowse: "Browse only",
  gateBrowseHint: "View the menu without ordering.",
  gateOrder: "Order online",
  gateOrderHint: "Sign in as a customer to place a cash order.",
  gateReserve: "Reserve a table",
  gateReserveHint: "Sign in as a customer and book a table online.",
  gateReserveNoPhone: "This restaurant has not added a phone number yet.",
  gateServiceUnavailable: "This service is currently unavailable.",
  checkout: "Checkout",
  checkoutSubtitle: "Complete your order",
  placeOrder: "Place order",
  placing: "Placing order…",
  chooseFulfillment: "Order type",
  fulfillmentDineInHint: "Dine in at the restaurant",
  fulfillmentDeliveryHint: "Deliver to your address",
  tableNumberPlaceholder: "Enter table number",
  selectTable: "Table",
  selectTablePlaceholder: "Select a table",
  noActiveTables: "No active tables available right now.",
  tableOccupied: "Occupied",
  tableSeats: "{count} seats",
  stayDuration: "Stay duration",
  stayDurationHint: "How long will you stay? Limited by the restaurant maximum.",
  durationOption: "{hours}h {minutes}m",
  durationShort: "{minutes} min",
  noteOptional: "Note (optional)",
  notePlaceholder: "Add a note (e.g. no onion, extra sauce…)",
  orderSummary: "Order summary",
  paymentMethod: "Payment method",
  selectAddress: "Delivery address",
  addAddress: "Add address",
  addressLabel: "Label",
  addressLine: "Full address",
  addressNotes: "Notes",
  setDefault: "Default address",
  saveAddress: "Save address",
  deleteAddress: "Delete",
  myOrders: "My orders",
  orderDetails: "Order details",
  myAddresses: "My addresses",
  accountTitle: "My account",
  noAddresses: "No saved addresses yet.",
  orderPlaced: "Order placed",
  orderPlacedBody: "Your order code is {code}. Pay in cash.",
  trackOrderReceived: "Order received",
  trackOrderConfirmed: "Restaurant confirmed",
  trackOrderPreparing: "Preparing your order",
  trackCourierToStore: "Courier heading to store",
  trackReadyPickup: "Ready for pickup",
  trackViewOrder: "View order",
  trackMoreOrders: "More active orders",
  trackHideOrders: "Hide orders",
  trackCloseBar: "Hide order tracker",
  trackShowBar: "Show active orders",
  freeDeliveryApplied: "Free delivery",
  loginToOrder: "Sign in to order",
  browseOnly: "Browsing only",
  customerLoginTitle: "Sign in to order",
  customerLoginBody: "Use your customer account to place a cash order.",
  customerRegisterTitle: "Create customer account",
  customerRegisterBody: "Quick signup so you can order from this menu.",
  customerBackToMenu: "Back to menu",
  customerSubmitLogin: "Sign in",
  customerSubmitRegister: "Create account",
  customerNoAccount: "New here?",
  customerHasAccount: "Already have an account?",
  navHome: "Home",
  navOrders: "Orders",
  navAccount: "Account",
  orderAgain: "Order again",
  itemsCount: "{count} items",
  completionTime: "Placed",
  languageLabel: "Language",
  signOut: "Sign out",
  recentRestaurants: "Recent places",
  homeEmptyTitle: "No orders yet",
  homeEmptyBody: "Open a restaurant menu to place your first cash order.",
  openMenu: "Open menu",
  cartTitle: "Order cart",
  cartItemsBadge: "{count} items",
  clearCart: "Clear cart",
  couponPrompt: "Have a discount coupon?",
  couponAdd: "+ Add coupon",
  couponApply: "Apply",
  couponRemove: "Remove",
  couponPlaceholder: "Coupon code",
  couponApplied: "Coupon applied",
  discount: "Discount",
  completeOrder: "Complete order",
  couponsTitle: "Coupon codes",
  couponsDescription: "Create discount codes customers can apply at checkout.",
  couponCode: "Code",
  couponType: "Discount type",
  couponTypePercent: "Percent",
  couponTypeFixed: "Fixed amount",
  couponValue: "Value",
  couponMinSubtotal: "Minimum subtotal",
  couponMaxDiscount: "Max discount",
  couponMaxUses: "Max uses",
  couponActive: "Active",
  couponCreate: "Create coupon",
  couponEmpty: "No coupons yet.",
  couponUses: "{count} uses",
  couponDisable: "Disable",
  couponEnable: "Enable",
  couponDelete: "Delete",
  messages: messagesEn,
};

export const ordersCopyAr: OrdersCopy = {
  title: "الطلبات",
  settingsTitle: "إعدادات الطلب",
  settingsDescription: "فعّل الطلب أونلاين وحدّد رسوم التوصيل لمطعمك.",
  ordersNav: "الطلبات",
  emptyTitle: "لا توجد طلبات بعد",
  emptyDescription: "عند طلب العملاء من قائمتك ستظهر الطلبات هنا.",
  pendingEmpty: "لا توجد طلبات قيد الانتظار.",
  enableOrdering: "تفعيل الطلب أونلاين",
  enableOrderingHint: "اسمح للعملاء بطلب من قائمتك العامة.",
  enableDelivery: "السماح بالتوصيل",
  enableDeliveryHint: "قدّم التوصيل مع رسوم وحد أدنى للتوصيل المجاني.",
  enableDineIn: "السماح بالطلب من المطعم",
  enableDineInHint: "قبول طلبات الصالة / الطاولات من القائمة.",
  enableReservation: "السماح بحجز طاولة",
  enableReservationHint: "إتاحة حجز الطاولة من المنيو العام.",
  reservationMaxDuration: "أقصى مدة للحجز",
  reservationMaxDurationHint: "أطول مدة يمكن للزبون اختيارها عند الحجز.",
  deliveryFee: "رسوم التوصيل",
  freeDeliveryMin: "توصيل مجاني من",
  freeDeliveryHint: "اختياري. اتركه فارغًا لعدم إلغاء الرسوم.",
  deliveryEta: "وقت التوصيل المتوقع",
  deliveryEtaHint: "بالدقائق ويظهر في المنيو العام (5–180). اتركه فارغًا للإخفاء.",
  showRatings: "إظهار التقييمات في المنيو", 
  saveSettings: "حفظ إعدادات الطلب",
  status: statusesAr,
  fulfillmentDelivery: "توصيل",
  fulfillmentDineIn: "في المطعم",
  fulfillmentTakeaway: "استلام",
  tableNumber: "رقم الطاولة",
  customer: "العميل",
  items: "العناصر",
  subtotal: "المجموع الفرعي",
  delivery: "التوصيل",
  total: "الإجمالي",
  note: "ملاحظة",
  address: "العنوان",
  cash: "كاش",
  updateStatus: "تحديث الحالة",
  orderCode: "طلب",
  placedAt: "وقت الطلب",
  openOrder: "عرض",
  closeOrder: "إغلاق",
  previousPage: "السابق",
  nextPage: "التالي",
  pageOf: "صفحة {page} من {total}",
  showingOrders: "عرض {from}–{to} من {total}",
  backToOrders: "العودة للطلبات",
  gateTitle: "كيف تريد استخدام هذه القائمة؟",
  gateBrowse: "تصفح فقط",
  gateBrowseHint: "عرض المنيو دون طلب.",
  gateOrder: "طلب أونلاين",
  gateOrderHint: "سجّل دخول الحريف ثم أرسل طلبًا كاش.",
  gateReserve: "حجز طاولة",
  gateReserveHint: "سجّل دخول الحريف واحجز طاولة أونلاين.",
  gateReserveNoPhone: "هذا المطعم لم يضف رقم هاتف بعد.",
  gateServiceUnavailable: "هذه الخدمة غير متاحة حالياً.",
  checkout: "إتمام الطلب",
  checkoutSubtitle: "أكمل طلبك",
  placeOrder: "تأكيد الطلب",
  placing: "جارٍ إرسال الطلب…",
  chooseFulfillment: "نوع الطلب",
  fulfillmentDineInHint: "تناول الطعام في المطعم",
  fulfillmentDeliveryHint: "توصيل إلى عنوانك",
  tableNumberPlaceholder: "أدخل رقم الطاولة",
  selectTable: "الطاولة",
  selectTablePlaceholder: "اختر طاولة",
  noActiveTables: "لا توجد طاولات نشطة حالياً.",
  tableOccupied: "مشغولة",
  tableSeats: "{count} مقاعد",
  stayDuration: "مدة الجلوس",
  stayDurationHint: "كم ستجلس؟ ضمن الحد الأقصى الذي يحدده المطعم.",
  durationOption: "{hours}س {minutes}د",
  durationShort: "{minutes} دقيقة",
  noteOptional: "ملاحظة (اختياري)",
  notePlaceholder: "أضف ملاحظة (مثلاً بدون بصل، صلصة إضافية…)",
  orderSummary: "ملخص الطلب",
  paymentMethod: "طريقة الدفع",
  selectAddress: "عنوان التوصيل",
  addAddress: "إضافة عنوان",
  addressLabel: "التسمية",
  addressLine: "العنوان الكامل",
  addressNotes: "ملاحظات",
  setDefault: "العنوان الافتراضي",
  saveAddress: "حفظ العنوان",
  deleteAddress: "حذف",
  myOrders: "طلباتي",
  orderDetails: "تفاصيل الطلب",
  myAddresses: "عناويني",
  accountTitle: "حسابي",
  noAddresses: "لا توجد عناوين محفوظة بعد.",
  orderPlaced: "تم إرسال الطلب",
  orderPlacedBody: "رمز طلبك هو {code}. الدفع كاش.",
  trackOrderReceived: "تم استلام الطلب",
  trackOrderConfirmed: "أكد المطعم الطلب",
  trackOrderPreparing: "جاري تحضير طلبك",
  trackCourierToStore: "المندوب في الطريق للمطعم",
  trackReadyPickup: "جاهز للاستلام",
  trackViewOrder: "عرض الطلب",
  trackMoreOrders: "طلبات أخرى جارية",
  trackHideOrders: "إخفاء الطلبات",
  trackCloseBar: "إخفاء تتبّع الطلب",
  trackShowBar: "عرض الطلبات الجارية",
  freeDeliveryApplied: "توصيل مجاني",
  loginToOrder: "سجّل الدخول للطلب",
  browseOnly: "تصفح فقط",
  customerLoginTitle: "سجّل الدخول للطلب",
  customerLoginBody: "استخدم حساب الحريف لإرسال طلب كاش.",
  customerRegisterTitle: "إنشاء حساب حريف",
  customerRegisterBody: "تسجيل سريع لتطلب من هذا المنيو.",
  customerBackToMenu: "العودة للمنيو",
  customerSubmitLogin: "دخول",
  customerSubmitRegister: "إنشاء حساب",
  customerNoAccount: "جديد هنا؟",
  customerHasAccount: "لديك حساب؟",
  navHome: "الرئيسية",
  navOrders: "الطلبات",
  navAccount: "حسابي",
  orderAgain: "اطلب مجدداً",
  itemsCount: "{count} عناصر",
  completionTime: "وقت الطلب",
  languageLabel: "اللغة",
  signOut: "تسجيل الخروج",
  recentRestaurants: "أماكن حديثة",
  homeEmptyTitle: "لا توجد طلبات بعد",
  homeEmptyBody: "افتح منيو مطعم لترسل أول طلب كاش.",
  openMenu: "فتح المنيو",
  cartTitle: "سلة الطلبات",
  cartItemsBadge: "{count} عناصر",
  clearCart: "تفريغ السلة",
  couponPrompt: "لديك كوبون خصم؟",
  couponAdd: "+ إضافة الكوبون",
  couponApply: "تطبيق",
  couponRemove: "إزالة",
  couponPlaceholder: "رمز الكوبون",
  couponApplied: "تم تطبيق الكوبون",
  discount: "الخصم",
  completeOrder: "إتمام الطلب",
  couponsTitle: "أكواد الخصم",
  couponsDescription: "أنشئ أكواد خصم يمكن للزبائن استخدامها عند الطلب.",
  couponCode: "الرمز",
  couponType: "نوع الخصم",
  couponTypePercent: "نسبة مئوية",
  couponTypeFixed: "مبلغ ثابت",
  couponValue: "القيمة",
  couponMinSubtotal: "حد أدنى للمجموع",
  couponMaxDiscount: "أقصى خصم",
  couponMaxUses: "أقصى استخدامات",
  couponActive: "مفعّل",
  couponCreate: "إنشاء كوبون",
  couponEmpty: "لا توجد كوبونات بعد.",
  couponUses: "{count} استخدامات",
  couponDisable: "إيقاف",
  couponEnable: "تفعيل",
  couponDelete: "حذف",
  messages: messagesAr,
};
