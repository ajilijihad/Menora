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
  enableDelivery: string;
  enableDineIn: string;
  deliveryFee: string;
  freeDeliveryMin: string;
  freeDeliveryHint: string;
  saveSettings: string;
  status: Record<OrderStatus, string>;
  fulfillmentDelivery: string;
  fulfillmentDineIn: string;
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
  backToOrders: string;
  gateTitle: string;
  gateBrowse: string;
  gateBrowseHint: string;
  gateOrder: string;
  gateOrderHint: string;
  checkout: string;
  placeOrder: string;
  placing: string;
  chooseFulfillment: string;
  selectAddress: string;
  addAddress: string;
  addressLabel: string;
  addressLine: string;
  addressNotes: string;
  setDefault: string;
  saveAddress: string;
  deleteAddress: string;
  myOrders: string;
  myAddresses: string;
  accountTitle: string;
  noAddresses: string;
  orderPlaced: string;
  orderPlacedBody: string;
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
  table_required: "Enter the table number.",
  address_required: "Choose a delivery address.",
  address_invalid: "Check the address details.",
  cart_empty: "Your cart is empty.",
  cart_invalid: "Some cart items are no longer valid.",
  fee_invalid: "Check the delivery fee values.",
  status_invalid: "That status is not allowed.",
  auth_required: "Sign in to place an order.",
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
  table_required: "أدخل رقم الطاولة.",
  address_required: "اختر عنوان التوصيل.",
  address_invalid: "راجع بيانات العنوان.",
  cart_empty: "سلتك فارغة.",
  cart_invalid: "بعض عناصر السلة لم تعد صالحة.",
  fee_invalid: "راجع قيم رسوم التوصيل.",
  status_invalid: "هذه الحالة غير مسموحة.",
  auth_required: "سجّل الدخول لإتمام الطلب.",
};

export const ordersCopyEn: OrdersCopy = {
  title: "Orders",
  settingsTitle: "Ordering settings",
  settingsDescription: "Turn on online ordering and set delivery fees.",
  ordersNav: "Orders",
  emptyTitle: "No orders yet",
  emptyDescription: "When customers place orders from your menu, they appear here.",
  pendingEmpty: "No pending orders.",
  enableOrdering: "Enable online ordering",
  enableDelivery: "Allow delivery",
  enableDineIn: "Allow order from restaurant",
  deliveryFee: "Delivery fee",
  freeDeliveryMin: "Free delivery from",
  freeDeliveryHint: "Optional. Leave empty to never waive the fee.",
  saveSettings: "Save ordering settings",
  status: statusesEn,
  fulfillmentDelivery: "Delivery",
  fulfillmentDineIn: "From restaurant",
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
  backToOrders: "Back to orders",
  gateTitle: "How do you want to use this menu?",
  gateBrowse: "Browse menu",
  gateBrowseHint: "View dishes without ordering.",
  gateOrder: "Order from menu",
  gateOrderHint: "Sign in and place a cash order.",
  checkout: "Checkout",
  placeOrder: "Place order",
  placing: "Placing order…",
  chooseFulfillment: "Order type",
  selectAddress: "Delivery address",
  addAddress: "Add address",
  addressLabel: "Label",
  addressLine: "Full address",
  addressNotes: "Notes",
  setDefault: "Default address",
  saveAddress: "Save address",
  deleteAddress: "Delete",
  myOrders: "My orders",
  myAddresses: "My addresses",
  accountTitle: "My account",
  noAddresses: "No saved addresses yet.",
  orderPlaced: "Order placed",
  orderPlacedBody: "Your order code is {code}. Pay in cash.",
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
  messages: messagesEn,
};

export const ordersCopyAr: OrdersCopy = {
  title: "الطلبات",
  settingsTitle: "إعدادات الطلب",
  settingsDescription: "فعّل الطلب أونلاين وحدّد رسوم التوصيل.",
  ordersNav: "الطلبات",
  emptyTitle: "لا توجد طلبات بعد",
  emptyDescription: "عند طلب العملاء من قائمتك ستظهر الطلبات هنا.",
  pendingEmpty: "لا توجد طلبات قيد الانتظار.",
  enableOrdering: "تفعيل الطلب أونلاين",
  enableDelivery: "السماح بالتوصيل",
  enableDineIn: "السماح بالطلب من المطعم",
  deliveryFee: "رسوم التوصيل",
  freeDeliveryMin: "توصيل مجاني من",
  freeDeliveryHint: "اختياري. اتركه فارغًا لعدم إلغاء الرسوم.",
  saveSettings: "حفظ إعدادات الطلب",
  status: statusesAr,
  fulfillmentDelivery: "توصيل",
  fulfillmentDineIn: "من المطعم",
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
  backToOrders: "العودة للطلبات",
  gateTitle: "كيف تريد استخدام هذه القائمة؟",
  gateBrowse: "تصفح المنيو",
  gateBrowseHint: "عرض الأطباق دون طلب.",
  gateOrder: "طلب من المنيو",
  gateOrderHint: "سجّل الدخول وأرسل طلبًا كاش.",
  checkout: "إتمام الطلب",
  placeOrder: "تأكيد الطلب",
  placing: "جارٍ إرسال الطلب…",
  chooseFulfillment: "نوع الطلب",
  selectAddress: "عنوان التوصيل",
  addAddress: "إضافة عنوان",
  addressLabel: "التسمية",
  addressLine: "العنوان الكامل",
  addressNotes: "ملاحظات",
  setDefault: "العنوان الافتراضي",
  saveAddress: "حفظ العنوان",
  deleteAddress: "حذف",
  myOrders: "طلباتي",
  myAddresses: "عناويني",
  accountTitle: "حسابي",
  noAddresses: "لا توجد عناوين محفوظة بعد.",
  orderPlaced: "تم إرسال الطلب",
  orderPlacedBody: "رمز طلبك هو {code}. الدفع كاش.",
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
  messages: messagesAr,
};
