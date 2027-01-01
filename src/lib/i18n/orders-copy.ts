import type { OrderMessageCode, OrderStatus } from "@/lib/orders/schema";

export type OrdersCopy = {
  title: string;
  settingsTitle: string;
  settingsDescription: string;
  ordersNav: string;
  emptyTitle: string;
  emptyDescription: string;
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
  loyaltyTitle: string;
  loyaltyDescription: string;
  enablePoints: string;
  enablePointsHint: string;
  pointsEarnMode: string;
  pointsEarnModeProduct: string;
  pointsEarnModeOrderTotal: string;
  pointsEarnModeHint: string;
  pointsPerCurrency: string;
  pointsPerCurrencyHint: string;
  pointsEarnPerCurrency: string;
  pointsEarnPerCurrencyHint: string;
  saveSettings: string;
  savingSettings: string;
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
  orderCode: string;
  copyOrderCode: string;
  orderCodeCopied: string;
  openOrder: string;
  printOrder: string;
  printThankYou: string;
  closeOrder: string;
  previousPage: string;
  nextPage: string;
  pageOf: string;
  showingOrders: string;
  searchOrders: string;
  searchOrdersPlaceholder: string;
  searchOrdersEmpty: string;
  clearSearch: string;
  backToOrders: string;
  gateTitle: string;
  gateBrowse: string;
  gateBrowseHint: string;
  gateOrder: string;
  gateOrderHint: string;
  gateReserve: string;
  gateReserveHint: string;
  gateInstall: string;
  gateInstallHint: string;
  gateInstallIos: string;
  gateInstallManual: string;
  gateInstallDone: string;
  bookTable: string;
  gateServiceUnavailable: string;
  previewTitle: string;
  previewBody: string;
  previewBrowse: string;
  previewOrderHint: string;
  previewDashboard: string;
  previewSwitchAccount: string;
  businessSessionTitle: string;
  businessSessionBody: string;
  businessSessionDashboard: string;
  businessSessionSwitch: string;
  checkout: string;
  checkoutSubtitle: string;
  checkoutLoading: string;
  placeOrder: string;
  placing: string;
  chooseFulfillment: string;
  fulfillmentDineInHint: string;
  fulfillmentDeliveryHint: string;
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
  pickLocation: string;
  myLocation: string;
  locating: string;
  locationDenied: string;
  locationUnavailable: string;
  addressLookup: string;
  addressLookupFailed: string;
  addressNotes: string;
  setDefault: string;
  saveAddress: string;
  savingAddress: string;
  editAddress: string;
  deleteAddress: string;
  deleteAddressTitle: string;
  deleteAddressBody: string;
  cancel: string;
  deletingAddress: string;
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
  couponsAccountTitle: string;
  couponsAccountEmpty: string;
  couponUseNow: string;
  couponMinOrder: string;
  couponMaxOff: string;
  couponEndsIn: string;
  couponEnterCode: string;
  couponBadge: string;
  couponOffPercent: string;
  couponOffFixed: string;
  couponToday: string;
  couponDayShort: string;
  couponHourShort: string;
  couponMinShort: string;
  couponSecShort: string;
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
  couponEdit: string;
  couponSave: string;
  couponCancel: string;
  couponEmpty: string;
  couponUses: string;
  couponDisable: string;
  couponEnable: string;
  couponDelete: string;
  pointsYouWillEarn: string;
  pointsAmount: string;
  pointsDiscount: string;
  pointsRedeemTitle: string;
  pointsUseBalance: string;
  pointsBalanceLine: string;
  pointsRedeemApplied: string;
  pointsProfileTitle: string;
  pointsProfileEmpty: string;
  pointsProfileValue: string;
  pointsProductsTitle: string;
  pointsProductsHint: string;
  pointsProductsEmpty: string;
  pointsProductColumn: string;
  pointsPointsColumn: string;
  saveLoyalty: string;
  savingLoyalty: string;
  taxTitle: string;
  taxDescription: string;
  tvaCardTitle: string;
  tvaCardHint: string;
  tvaEnabledLabel: string;
  pricesIncludeTva: string;
  pricesIncludeTvaHint: string;
  tvaRate: string;
  tvaRateHint: string;
  savingTva: string;
  taxReset: string;
  taxSaveChanges: string;
  tvaLine: string;
  tvaLineWithRate: string;
  taxExtraTitle: string;
  taxExtraHint: string;
  taxName: string;
  taxNamePlaceholder: string;
  taxAmount: string;
  taxStatus: string;
  taxActions: string;
  taxActive: string;
  taxInactive: string;
  addTax: string;
  saveTax: string;
  emptyTaxes: string;
  taxDelete: string;
  taxEdit: string;
  taxesLine: string;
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
  plan_limit: "This plan has reached its monthly order limit.",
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
  points_invalid: "Not enough loyalty points for this order.",
  tax_invalid: "Check the TVA rate or tax name and amount.",
};

const messagesAr: Record<OrderMessageCode, string> = {
  saved: "تم الحفظ.",
  save_failed: "تعذر الحفظ. حاول مرة أخرى.",
  not_found: "غير موجود.",
  forbidden: "ليس لديك صلاحية.",
  unconfigured: "الطلبات غير مهيأة في هذه البيئة.",
  rate_limited: "طلبات كثيرة. انتظر قليلاً.",
  ordering_disabled: "الطلب أونلاين متوقف لهذه القائمة.",
  plan_limit: "وصلت هذه الخطة إلى حد الطلبات الشهري.",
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
  points_invalid: "رصيد النقاط غير كافٍ لهذا الطلب.",
  tax_invalid: "راجع نسبة TVA أو اسم الضريبة ومبلغها.",
};

export const ordersCopyEn: OrdersCopy = {
  title: "Orders",
  settingsTitle: "Ordering Settings",
  settingsDescription: "Turn on online ordering and set delivery fees for your restaurant.",
  ordersNav: "Orders",
  emptyTitle: "No orders yet",
  emptyDescription: "When customers place orders from your menu, they appear here.",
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
  loyaltyTitle: "Loyalty points",
  loyaltyDescription: "Let signed-in customers earn and redeem points on orders.",
  enablePoints: "Enable loyalty points",
  enablePointsHint: "Customers can collect points and apply them at checkout.",
  pointsEarnMode: "How points are earned",
  pointsEarnModeProduct: "Per product",
  pointsEarnModeOrderTotal: "Order subtotal",
  pointsEarnModeHint: "Per product uses each item’s points field; order subtotal uses the rate below.",
  pointsPerCurrency: "Points equal to 1 {currency}",
  pointsPerCurrencyHint: "How many points redeem for one unit of currency (e.g. 10 points = 1 SAR).",
  pointsEarnPerCurrency: "Points earned per 1 {currency} of subtotal",
  pointsEarnPerCurrencyHint: "Used when earn mode is order subtotal.",
  saveSettings: "Save Ordering Settings",
  savingSettings: "Saving…",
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
  orderCode: "Order",
  copyOrderCode: "Copy order code",
  orderCodeCopied: "Copied",
  openOrder: "View",
  printOrder: "Print",
  printThankYou: "Thank you",
  closeOrder: "Close",
  previousPage: "Previous",
  nextPage: "Next",
  pageOf: "Page {page} of {total}",
  showingOrders: "Showing {from}–{to} of {total}",
  searchOrders: "Search",
  searchOrdersPlaceholder: "Search by order code (e.g. STR57S)",
  searchOrdersEmpty: "No orders match that code.",
  clearSearch: "Clear",
  backToOrders: "Back to orders",
  gateTitle: "How do you want to use this menu?",
  gateBrowse: "Browse only",
  gateBrowseHint: "View the menu without ordering.",
  gateOrder: "Order online",
  gateOrderHint: "Sign in to place order.",
  gateReserve: "Reserve a table",
  gateReserveHint: "Sign in  and book a table online.",
  gateInstall: "Install apps",
  gateInstallHint: "Add this restaurant to your device like an app.",
  gateInstallIos: "Tap Share, then Add to Home Screen.",
  gateInstallManual: "Open the browser menu and choose Install app or Add to Home Screen.",
  gateInstallDone: "This restaurant is already installed.",
  bookTable: "Book",
  gateServiceUnavailable: "This service is currently unavailable.",
  previewTitle: "Menu preview",
  previewBody: "You are viewing this menu with a restaurant account. Ordering and reservations need a customer account.",
  previewBrowse: "Preview only",
  previewOrderHint: "Restaurant accounts can preview the menu. Sign in with a customer account to order.",
  previewDashboard: "Back to dashboard",
  previewSwitchAccount: "Sign out and use a customer account",
  businessSessionTitle: "Restaurant account signed in",
  businessSessionBody: "This session belongs to a restaurant, staff, or admin account. Ordering uses a separate customer account.",
  businessSessionDashboard: "Go to dashboard",
  businessSessionSwitch: "Sign out and continue as a customer",
  checkout: "Checkout",
  checkoutSubtitle: "Complete your order",
  checkoutLoading: "Loading tables…",
  placeOrder: "Place order",
  placing: "Placing order…",
  chooseFulfillment: "Order type",
  fulfillmentDineInHint: "Dine in at the restaurant",
  fulfillmentDeliveryHint: "Deliver to your address",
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
  pickLocation: "Choose location on the map",
  myLocation: "My location",
  locating: "Finding your location…",
  locationDenied: "Allow location access to use My location.",
  locationUnavailable: "Could not find your location.",
  addressLookup: "Reading address…",
  addressLookupFailed: "Could not read this address. You can type it below.",
  addressNotes: "Notes",
  setDefault: "Default address",
  saveAddress: "Save address",
  savingAddress: "Saving…",
  editAddress: "Edit address",
  deleteAddress: "Delete",
  deleteAddressTitle: "Delete this address?",
  deleteAddressBody: "This address will be removed from your account.",
  cancel: "Cancel",
  deletingAddress: "Deleting…",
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
  customerLoginBody: "Use a customer account to place a cash order. Restaurant accounts stay on the dashboard.",
  customerRegisterTitle: "Create customer account",
  customerRegisterBody: "Create a customer account with an email that is not used by the restaurant.",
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
  couponsAccountTitle: "Coupons",
  couponsAccountEmpty: "No discount codes are available right now.",
  couponUseNow: "Use now",
  couponMinOrder: "Min. order {amount}",
  couponMaxOff: "Up to {amount} off",
  couponEndsIn: "Ends in",
  couponEnterCode: "Enter the code",
  couponBadge: "Coupon",
  couponOffPercent: "{value}% off",
  couponOffFixed: "{amount} off",
  couponToday: "Today's coupons",
  couponDayShort: "d",
  couponHourShort: "h",
  couponMinShort: "m",
  couponSecShort: "s",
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
  couponEdit: "Edit",
  couponSave: "Save changes",
  couponCancel: "Cancel",
  couponEmpty: "No coupons yet.",
  couponUses: "{count} uses",
  couponDisable: "Disable",
  couponEnable: "Enable",
  couponDelete: "Delete",
  pointsYouWillEarn: "Points you will earn",
  pointsAmount: "{count} pts",
  pointsDiscount: "Points discount",
  pointsRedeemTitle: "Use loyalty points",
  pointsUseBalance: "Apply my points to this order",
  pointsBalanceLine: "Balance: {count} pts ≈ {money}",
  pointsRedeemApplied: "Using {count} pts (−{money})",
  pointsProfileTitle: "Loyalty points",
  pointsProfileEmpty: "No points yet. Complete an order to start earning.",
  pointsProfileValue: "{count} pts ≈ {money}",
  pointsProductsTitle: "Product points",
  pointsProductsHint: "Set how many points each product earns when earn mode is per product.",
  pointsProductsEmpty: "No products yet. Add products in the menu first.",
  pointsProductColumn: "Product",
  pointsPointsColumn: "Points",
  saveLoyalty: "Save loyalty settings",
  savingLoyalty: "Saving…",
  taxTitle: "Tax & VAT",
  taxDescription: "Configure VAT and extra taxes for your business.",
  tvaCardTitle: "VAT (Value Added Tax)",
  tvaCardHint: "Set the VAT rate applied to eligible products and orders.",
  tvaEnabledLabel: "VAT Enabled",
  pricesIncludeTva: "Product prices include VAT",
  pricesIncludeTvaHint: "On: product prices already include VAT — cart/orders show net subtotal + VAT (they add up to the product price). Off: VAT is added on top of the entered prices.",
  tvaRate: "VAT Rate (%)",
  tvaRateHint: "Enter the VAT percentage (0 – 100). Example: 15 for 15%.",
  savingTva: "Saving…",
  taxReset: "Reset",
  taxSaveChanges: "Save Changes",
  tvaLine: "VAT",
  tvaLineWithRate: "VAT ({rate}%)",
  taxExtraTitle: "Extra Taxes",
  taxExtraHint: "Add fixed amounts to every order total while active (e.g. service fee, shipping fee).",
  taxName: "Tax Name",
  taxNamePlaceholder: "e.g. Service fee",
  taxAmount: "Amount",
  taxStatus: "Status",
  taxActions: "Actions",
  taxActive: "Active",
  taxInactive: "Inactive",
  addTax: "Add Tax",
  saveTax: "Save tax",
  emptyTaxes: "No extra taxes yet.",
  taxDelete: "Delete",
  taxEdit: "Edit",
  taxesLine: "Taxes",
  messages: messagesEn,
};

export const ordersCopyAr: OrdersCopy = {
  title: "الطلبات",
  settingsTitle: "إعدادات الطلب",
  settingsDescription: "فعّل الطلب أونلاين وحدّد رسوم التوصيل لمطعمك.",
  ordersNav: "الطلبات",
  emptyTitle: "لا توجد طلبات بعد",
  emptyDescription: "عند طلب العملاء من قائمتك ستظهر الطلبات هنا.",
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
  loyaltyTitle: "نقاط الولاء",
  loyaltyDescription: "يمكن للعملاء المسجّلين كسب النقاط واستبدالها على الطلبات.",
  enablePoints: "تفعيل نقاط الولاء",
  enablePointsHint: "يجمع العملاء النقاط ويطبّقونها عند الدفع.",
  pointsEarnMode: "طريقة احتساب النقاط",
  pointsEarnModeProduct: "حسب المنتج",
  pointsEarnModeOrderTotal: "مجموع الطلب",
  pointsEarnModeHint: "حسب المنتج يستخدم حقل النقاط لكل صنف؛ مجموع الطلب يستخدم المعدل أدناه.",
  pointsPerCurrency: "نقاط تساوي 1 {currency}",
  pointsPerCurrencyHint: "عدد النقاط المطلوبة لاستبدال وحدة واحدة من العملة (مثلاً 10 نقاط = 1 ر.س).",
  pointsEarnPerCurrency: "نقاط لكل 1 {currency} من المجموع الفرعي",
  pointsEarnPerCurrencyHint: "يُستخدم عندما تكون الطريقة مجموع الطلب.",
  saveSettings: "حفظ إعدادات الطلب",
  savingSettings: "جاري الحفظ…",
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
  orderCode: "طلب",
  copyOrderCode: "نسخ رمز الطلب",
  orderCodeCopied: "تم النسخ",
  openOrder: "عرض",
  printOrder: "طباعة",
  printThankYou: "شكراً لزيارتكم",
  closeOrder: "إغلاق",
  previousPage: "السابق",
  nextPage: "التالي",
  pageOf: "صفحة {page} من {total}",
  showingOrders: "عرض {from}–{to} من {total}",
  searchOrders: "بحث",
  searchOrdersPlaceholder: "ابحث برمز الطلب (مثلاً STR57S)",
  searchOrdersEmpty: "لا توجد طلبات بهذا الرمز.",
  clearSearch: "مسح",
  backToOrders: "العودة للطلبات",
  gateTitle: "كيف تريد استخدام هذه القائمة؟",
  gateBrowse: "تصفح فقط",
  gateBrowseHint: "عرض المنيو دون طلب.",
  gateOrder: "طلب أونلاين",
  gateOrderHint: "سجّل دخول ثم أرسل طلبًا",
  gateReserve: "حجز طاولة",
  gateReserveHint: "سجّل دخول واحجز طاولة أونلاين.",
  gateInstall: "تثبيت التطبيق",
  gateInstallHint: "أضف هذا المطعم إلى جهازك كتطبيق.",
  gateInstallIos: "اضغط مشاركة ثم إضافة إلى الشاشة الرئيسية.",
  gateInstallManual: "افتح قائمة المتصفح واختر تثبيت التطبيق أو الإضافة إلى الشاشة الرئيسية.",
  gateInstallDone: "هذا المطعم مثبت مسبقاً.",
  bookTable: "حجز",
  gateServiceUnavailable: "هذه الخدمة غير متاحة حالياً.",
  previewTitle: "معاينة المنيو",
  previewBody: "أنت تعرض هذا المنيو بحساب مطعم. الطلب والحجز يحتاجان حساب عميل.",
  previewBrowse: "معاينة فقط",
  previewOrderHint: "حساب المطعم يعاين المنيو. للطلب سجّل الدخول بحساب عميل.",
  previewDashboard: "العودة للوحة التحكم",
  previewSwitchAccount: "تسجيل الخروج واستخدام حساب عميل",
  businessSessionTitle: "حساب مطعم مسجّل",
  businessSessionBody: "هذه الجلسة لحساب مطعم أو موظف أو أدمن. الطلب يتم بحساب عميل منفصل.",
  businessSessionDashboard: "الذهاب للوحة التحكم",
  businessSessionSwitch: "تسجيل الخروج والمتابعة كعميل",
  checkout: "إتمام الطلب",
  checkoutSubtitle: "أكمل طلبك",
  checkoutLoading: "جاري تحميل الطاولات…",
  placeOrder: "تأكيد الطلب",
  placing: "جارٍ إرسال الطلب…",
  chooseFulfillment: "نوع الطلب",
  fulfillmentDineInHint: "تناول الطعام في المطعم",
  fulfillmentDeliveryHint: "توصيل إلى عنوانك",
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
  pickLocation: "اختر الموقع على الخريطة",
  myLocation: "موقعي",
  locating: "جارٍ تحديد موقعك…",
  locationDenied: "اسمح بالوصول إلى الموقع لاستخدام موقعي.",
  locationUnavailable: "تعذر تحديد موقعك.",
  addressLookup: "جارٍ قراءة العنوان…",
  addressLookupFailed: "تعذر قراءة هذا العنوان. يمكنك كتابته أدناه.",
  addressNotes: "ملاحظات",
  setDefault: "العنوان الافتراضي",
  saveAddress: "حفظ العنوان",
  savingAddress: "جارٍ الحفظ…",
  editAddress: "تعديل العنوان",
  deleteAddress: "حذف",
  deleteAddressTitle: "حذف هذا العنوان؟",
  deleteAddressBody: "سيُحذف هذا العنوان من حسابك.",
  cancel: "إلغاء",
  deletingAddress: "جارٍ الحذف…",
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
  customerLoginBody: "استخدم حساب عميل لإرسال طلب كاش. حساب المطعم يبقى في لوحة التحكم.",
  customerRegisterTitle: "إنشاء حساب حريف",
  customerRegisterBody: "أنشئ حساب عميل بإيميل غير مستخدم في حساب المطعم.",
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
  couponsAccountTitle: "القسائم",
  couponsAccountEmpty: "لا توجد أكواد خصم متاحة الآن.",
  couponUseNow: "استخدمها الآن",
  couponMinOrder: "الحد الأدنى للطلب {amount}",
  couponMaxOff: "وفر حتى {amount}",
  couponEndsIn: "تنتهي صلاحيتها في",
  couponEnterCode: "أدخل الرمز",
  couponBadge: "كوبون",
  couponOffPercent: "خصم %{value}",
  couponOffFixed: "خصم {amount}",
  couponToday: "قسائمك اليوم",
  couponDayShort: "ي",
  couponHourShort: "س",
  couponMinShort: "د",
  couponSecShort: "ث",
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
  couponEdit: "تعديل",
  couponSave: "حفظ التعديلات",
  couponCancel: "إلغاء",
  couponEmpty: "لا توجد كوبونات بعد.",
  couponUses: "{count} استخدامات",
  couponDisable: "إيقاف",
  couponEnable: "تفعيل",
  couponDelete: "حذف",
  pointsYouWillEarn: "النقاط التي ستربحها",
  pointsAmount: "{count} نقطة",
  pointsDiscount: "خصم النقاط",
  pointsRedeemTitle: "استخدام نقاط الولاء",
  pointsUseBalance: "تطبيق نقاطي على هذا الطلب",
  pointsBalanceLine: "الرصيد: {count} نقطة ≈ {money}",
  pointsRedeemApplied: "استخدام {count} نقطة (−{money})",
  pointsProfileTitle: "نقاط الولاء",
  pointsProfileEmpty: "لا توجد نقاط بعد. أكمل طلباً لتبدأ بجمع النقاط.",
  pointsProfileValue: "{count} نقطة ≈ {money}",
  pointsProductsTitle: "نقاط المنتجات",
  pointsProductsHint: "حدد عدد النقاط التي يربحها كل منتج عندما تكون طريقة الكسب حسب المنتج.",
  pointsProductsEmpty: "لا توجد منتجات بعد. أضف منتجات من المنيو أولاً.",
  pointsProductColumn: "المنتج",
  pointsPointsColumn: "النقاط",
  saveLoyalty: "حفظ إعدادات النقاط",
  savingLoyalty: "جاري الحفظ…",
  taxTitle: "الضريبة و VAT",
  taxDescription: "اضبط ضريبة القيمة المضافة (VAT) والضرائب الإضافية لعملك.",
  tvaCardTitle: "VAT (ضريبة القيمة المضافة)",
  tvaCardHint: "حدّد نسبة VAT المطبقة على المنتجات والطلبات المؤهلة.",
  tvaEnabledLabel: "VAT مفعّل",
  pricesIncludeTva: "أسعار المنتجات تشمل VAT",
  pricesIncludeTvaHint: "مفعّل: أسعار المنتجات تشمل VAT — تظهر السلة/الطلب المجموع بدون ضريبة ثم سطر VAT (ومجموعهما = سعر المنتج). معطّل: تُضاف نسبة VAT فوق الأسعار المدخلة.",
  tvaRate: "نسبة VAT (%)",
  tvaRateHint: "أدخل نسبة VAT من 0 إلى 100. مثال: 15 تعني 15%.",
  savingTva: "جاري الحفظ…",
  taxReset: "إعادة تعيين",
  taxSaveChanges: "حفظ التغييرات",
  tvaLine: "VAT",
  tvaLineWithRate: "VAT ({rate}%)",
  taxExtraTitle: "ضرائب إضافية",
  taxExtraHint: "أضف مبالغًا ثابتة إلى إجمالي كل طلب ما دامت مفعّلة (مثل رسوم الخدمة أو الشحن).",
  taxName: "اسم الضريبة",
  taxNamePlaceholder: "مثل: رسوم الخدمة",
  taxAmount: "المبلغ",
  taxStatus: "الحالة",
  taxActions: "الإجراءات",
  taxActive: "مفعّلة",
  taxInactive: "معطّلة",
  addTax: "إضافة ضريبة",
  saveTax: "حفظ الضريبة",
  emptyTaxes: "لا توجد ضرائب إضافية بعد.",
  taxDelete: "حذف",
  taxEdit: "تعديل",
  taxesLine: "الضرائب",
  messages: messagesAr,
};

const statusesFr: Record<OrderStatus, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  preparing: "En préparation",
  ready: "Prête",
  completed: "Terminée",
  cancelled: "Annulée",
};

const messagesFr: Record<OrderMessageCode, string> = {
  saved: "Enregistré.",
  save_failed: "Impossible d’enregistrer. Réessayez.",
  not_found: "Introuvable.",
  forbidden: "Vous n’avez pas accès.",
  unconfigured: "Les commandes ne sont pas configurées dans cet environnement.",
  rate_limited: "Trop de requêtes. Patientez un instant.",
  ordering_disabled: "La commande en ligne est désactivée pour ce menu.",
  plan_limit: "Cette offre a atteint sa limite mensuelle de commandes.",
  fulfillment_invalid: "Choisissez un type de commande valide.",
  table_required: "Sélectionnez une table.",
  table_inactive: "Cette table n’est plus disponible. Choisissez-en une autre.",
  table_occupied: "Cette table est occupée. Choisissez-en une autre.",
  duration_invalid: "Choisissez une durée de séjour valide.",
  address_required: "Choisissez une adresse de livraison.",
  address_invalid: "Vérifiez les informations de l’adresse.",
  cart_empty: "Votre panier est vide.",
  cart_invalid: "Certains articles du panier ne sont plus valides.",
  fee_invalid: "Vérifiez les montants des frais de livraison.",
  status_invalid: "Ce statut n’est pas autorisé.",
  auth_required: "Connectez-vous pour passer une commande.",
  coupon_invalid: "Ce code promo n’est pas valide.",
  coupon_taken: "Ce code promo existe déjà.",
  status_conflict: "Ce changement de statut n’est pas autorisé.",
  points_invalid: "Pas assez de points de fidélité pour cette commande.",
  tax_invalid: "Vérifiez le taux de TVA ou le nom et le montant de la taxe.",
};

export const ordersCopyFr: OrdersCopy = {
  title: "Commandes",
  settingsTitle: "Paramètres de commande",
  settingsDescription: "Activez la commande en ligne et définissez les frais de livraison de votre restaurant.",
  ordersNav: "Commandes",
  emptyTitle: "Aucune commande pour le moment",
  emptyDescription: "Lorsque les clients passent commande depuis votre menu, elles apparaissent ici.",
  enableOrdering: "Activer la commande en ligne",
  enableOrderingHint: "Permettez aux clients de commander depuis votre menu public.",
  enableDelivery: "Autoriser la livraison",
  enableDeliveryHint: "Proposez la livraison avec des frais optionnels et un seuil de gratuité.",
  enableDineIn: "Autoriser la commande au restaurant",
  enableDineInHint: "Acceptez les commandes sur place / à table depuis le menu.",
  enableReservation: "Autoriser la réservation de table",
  enableReservationHint: "Permettez aux clients de réserver une table depuis le menu public.",
  reservationMaxDuration: "Durée maximale de réservation",
  reservationMaxDurationHint: "Durée la plus longue qu’un client peut choisir lors de la réservation.",
  deliveryFee: "Frais de livraison",
  freeDeliveryMin: "Livraison gratuite à partir de",
  freeDeliveryHint: "Facultatif. Laissez vide pour ne jamais offrir les frais.",
  deliveryEta: "Délai de livraison estimé",
  deliveryEtaHint: "Minutes affichées sur le menu public (5–180). Laissez vide pour masquer.",
  showRatings: "Afficher les notes sur le menu",
  loyaltyTitle: "Points de fidélité",
  loyaltyDescription: "Permettez aux clients connectés de gagner et d’utiliser des points sur les commandes.",
  enablePoints: "Activer les points de fidélité",
  enablePointsHint: "Les clients peuvent collecter des points et les appliquer au paiement.",
  pointsEarnMode: "Mode d’attribution des points",
  pointsEarnModeProduct: "Par produit",
  pointsEarnModeOrderTotal: "Sous-total de la commande",
  pointsEarnModeHint: "Par produit utilise le champ points de chaque article ; le sous-total utilise le taux ci-dessous.",
  pointsPerCurrency: "Points équivalents à 1 {currency}",
  pointsPerCurrencyHint: "Nombre de points nécessaires pour une unité de devise (ex. 10 points = 1 SAR).",
  pointsEarnPerCurrency: "Points gagnés par 1 {currency} de sous-total",
  pointsEarnPerCurrencyHint: "Utilisé lorsque le mode d’attribution est le sous-total de la commande.",
  saveSettings: "Enregistrer les paramètres de commande",
  savingSettings: "Enregistrement…",
  status: statusesFr,
  fulfillmentDelivery: "Livraison",
  fulfillmentDineIn: "Sur place",
  fulfillmentTakeaway: "À emporter",
  tableNumber: "Numéro de table",
  customer: "Client",
  items: "Articles",
  subtotal: "Sous-total",
  delivery: "Livraison",
  total: "Total",
  note: "Note",
  address: "Adresse",
  cash: "Espèces",
  orderCode: "Commande",
  copyOrderCode: "Copier le code de commande",
  orderCodeCopied: "Copié",
  openOrder: "Voir",
  printOrder: "Imprimer",
  printThankYou: "Merci",
  closeOrder: "Fermer",
  previousPage: "Précédent",
  nextPage: "Suivant",
  pageOf: "Page {page} sur {total}",
  showingOrders: "Affichage de {from}–{to} sur {total}",
  searchOrders: "Rechercher",
  searchOrdersPlaceholder: "Rechercher par code de commande (ex. STR57S)",
  searchOrdersEmpty: "Aucune commande ne correspond à ce code.",
  clearSearch: "Effacer",
  backToOrders: "Retour aux commandes",
  gateTitle: "Comment souhaitez-vous utiliser ce menu ?",
  gateBrowse: "Consulter uniquement",
  gateBrowseHint: "Voir le menu sans commander.",
  gateOrder: "Commander en ligne",
  gateOrderHint: "Connectez-vous pour passer une commande",
  gateReserve: "Réserver une table",
  gateReserveHint: "Connectez-vous et réservez une table en ligne.",
  gateInstall: "Installer l'application",
  gateInstallHint: "Ajoutez ce restaurant à votre appareil comme une application.",
  gateInstallIos: "Touchez Partager, puis Sur l'écran d'accueil.",
  gateInstallManual: "Ouvrez le menu du navigateur et choisissez Installer l'application ou Ajouter à l'écran d'accueil.",
  gateInstallDone: "Ce restaurant est déjà installé.",
  bookTable: "Réserver",
  gateServiceUnavailable: "Ce service est actuellement indisponible.",
  previewTitle: "Aperçu du menu",
  previewBody: "Vous consultez ce menu avec un compte restaurant. La commande et les réservations nécessitent un compte client.",
  previewBrowse: "Aperçu uniquement",
  previewOrderHint: "Les comptes restaurant peuvent prévisualiser le menu. Connectez-vous avec un compte client pour commander.",
  previewDashboard: "Retour au tableau de bord",
  previewSwitchAccount: "Se déconnecter et utiliser un compte client",
  businessSessionTitle: "Compte restaurant connecté",
  businessSessionBody: "Cette session appartient à un compte restaurant, employé ou administrateur. La commande utilise un compte client distinct.",
  businessSessionDashboard: "Aller au tableau de bord",
  businessSessionSwitch: "Se déconnecter et continuer en tant que client",
  checkout: "Paiement",
  checkoutSubtitle: "Finalisez votre commande",
  checkoutLoading: "Chargement des tables…",
  placeOrder: "Passer la commande",
  placing: "Envoi de la commande…",
  chooseFulfillment: "Type de commande",
  fulfillmentDineInHint: "Manger au restaurant",
  fulfillmentDeliveryHint: "Livrer à votre adresse",
  selectTable: "Table",
  selectTablePlaceholder: "Sélectionnez une table",
  noActiveTables: "Aucune table active n’est disponible pour le moment.",
  tableOccupied: "Occupée",
  tableSeats: "{count} places",
  stayDuration: "Durée du séjour",
  stayDurationHint: "Combien de temps resterez-vous ? Limité au maximum du restaurant.",
  durationOption: "{hours} h {minutes} min",
  durationShort: "{minutes} min",
  noteOptional: "Note (facultatif)",
  notePlaceholder: "Ajoutez une note (ex. sans oignon, sauce en plus…)",
  orderSummary: "Récapitulatif de la commande",
  paymentMethod: "Mode de paiement",
  selectAddress: "Adresse de livraison",
  addAddress: "Ajouter une adresse",
  addressLabel: "Libellé",
  addressLine: "Adresse complète",
  pickLocation: "Choisir l’emplacement sur la carte",
  myLocation: "Ma position",
  locating: "Recherche de votre position…",
  locationDenied: "Autorisez l’accès à la position pour utiliser Ma position.",
  locationUnavailable: "Impossible de trouver votre position.",
  addressLookup: "Lecture de l’adresse…",
  addressLookupFailed: "Impossible de lire cette adresse. Vous pouvez la saisir ci-dessous.",
  addressNotes: "Notes",
  setDefault: "Adresse par défaut",
  saveAddress: "Enregistrer l’adresse",
  savingAddress: "Enregistrement…",
  editAddress: "Modifier l’adresse",
  deleteAddress: "Supprimer",
  deleteAddressTitle: "Supprimer cette adresse ?",
  deleteAddressBody: "Cette adresse sera retirée de votre compte.",
  cancel: "Annuler",
  deletingAddress: "Suppression…",
  myOrders: "Mes commandes",
  orderDetails: "Détails de la commande",
  myAddresses: "Mes adresses",
  accountTitle: "Mon compte",
  noAddresses: "Aucune adresse enregistrée pour le moment.",
  orderPlaced: "Commande passée",
  orderPlacedBody: "Votre code de commande est {code}. Payez en espèces.",
  trackOrderReceived: "Commande reçue",
  trackOrderConfirmed: "Restaurant a confirmé",
  trackOrderPreparing: "Préparation de votre commande",
  trackCourierToStore: "Le livreur se rend au restaurant",
  trackReadyPickup: "Prête à retirer",
  trackViewOrder: "Voir la commande",
  trackMoreOrders: "Autres commandes en cours",
  trackHideOrders: "Masquer les commandes",
  trackCloseBar: "Masquer le suivi de commande",
  trackShowBar: "Afficher les commandes en cours",
  freeDeliveryApplied: "Livraison gratuite",
  loginToOrder: "Connectez-vous pour commander",
  browseOnly: "Consultation uniquement",
  customerLoginTitle: "Connectez-vous pour commander",
  customerLoginBody: "Utilisez un compte client pour passer une commande en espèces. Les comptes restaurant restent sur le tableau de bord.",
  customerRegisterTitle: "Créer un compte client",
  customerRegisterBody: "Créez un compte client avec un e-mail qui n’est pas utilisé par le restaurant.",
  customerBackToMenu: "Retour au menu",
  customerSubmitLogin: "Se connecter",
  customerSubmitRegister: "Créer un compte",
  customerNoAccount: "Nouveau ici ?",
  customerHasAccount: "Vous avez déjà un compte ?",
  navHome: "Accueil",
  navOrders: "Commandes",
  navAccount: "Compte",
  orderAgain: "Commander à nouveau",
  itemsCount: "{count} articles",
  completionTime: "Passée",
  languageLabel: "Langue",
  signOut: "Se déconnecter",
  homeEmptyTitle: "Aucune commande pour le moment",
  homeEmptyBody: "Ouvrez le menu d’un restaurant pour passer votre première commande en espèces.",
  openMenu: "Ouvrir le menu",
  cartTitle: "Panier",
  cartItemsBadge: "{count} articles",
  clearCart: "Vider le panier",
  couponPrompt: "Vous avez un code promo ?",
  couponAdd: "+ Ajouter un code promo",
  couponApply: "Appliquer",
  couponRemove: "Retirer",
  couponPlaceholder: "Code promo",
  couponApplied: "Code promo appliqué",
  discount: "Remise",
  completeOrder: "Finaliser la commande",
  couponsTitle: "Codes promo",
  couponsAccountTitle: "Codes promo",
  couponsAccountEmpty: "Aucun code de réduction n’est disponible pour le moment.",
  couponUseNow: "Utiliser maintenant",
  couponMinOrder: "Commande min. {amount}",
  couponMaxOff: "Jusqu’à {amount} de réduction",
  couponEndsIn: "Se termine dans",
  couponEnterCode: "Saisissez le code",
  couponBadge: "Code promo",
  couponOffPercent: "{value} % de réduction",
  couponOffFixed: "{amount} de réduction",
  couponToday: "Codes promo du jour",
  couponDayShort: "j",
  couponHourShort: "h",
  couponMinShort: "m",
  couponSecShort: "s",
  couponsDescription: "Créez des codes de réduction que les clients peuvent appliquer au paiement.",
  couponCode: "Code",
  couponType: "Type de réduction",
  couponTypePercent: "Pourcentage",
  couponTypeFixed: "Montant fixe",
  couponValue: "Valeur",
  couponMinSubtotal: "Sous-total minimum",
  couponMaxDiscount: "Réduction max.",
  couponMaxUses: "Utilisations max.",
  couponActive: "Actif",
  couponCreate: "Créer un code promo",
  couponEdit: "Modifier",
  couponSave: "Enregistrer les modifications",
  couponCancel: "Annuler",
  couponEmpty: "Aucun code promo pour le moment.",
  couponUses: "{count} utilisations",
  couponDisable: "Désactiver",
  couponEnable: "Activer",
  couponDelete: "Supprimer",
  pointsYouWillEarn: "Points que vous allez gagner",
  pointsAmount: "{count} pts",
  pointsDiscount: "Remise points",
  pointsRedeemTitle: "Utiliser les points de fidélité",
  pointsUseBalance: "Appliquer mes points à cette commande",
  pointsBalanceLine: "Solde : {count} pts ≈ {money}",
  pointsRedeemApplied: "Utilisation de {count} pts (−{money})",
  pointsProfileTitle: "Points de fidélité",
  pointsProfileEmpty: "Aucun point pour le moment. Terminez une commande pour commencer à en gagner.",
  pointsProfileValue: "{count} pts ≈ {money}",
  pointsProductsTitle: "Points des produits",
  pointsProductsHint: "Définissez combien de points chaque produit rapporte lorsque le mode d’attribution est par produit.",
  pointsProductsEmpty: "Aucun produit pour le moment. Ajoutez d’abord des produits dans le menu.",
  pointsProductColumn: "Produit",
  pointsPointsColumn: "Points",
  saveLoyalty: "Enregistrer les paramètres de fidélité",
  savingLoyalty: "Enregistrement…",
  taxTitle: "Taxes et TVA",
  taxDescription: "Configurez la TVA et les taxes supplémentaires de votre établissement.",
  tvaCardTitle: "TVA (taxe sur la valeur ajoutée)",
  tvaCardHint: "Définissez le taux de TVA appliqué aux produits et commandes concernés.",
  tvaEnabledLabel: "TVA activée",
  pricesIncludeTva: "Les prix des produits incluent la TVA",
  pricesIncludeTvaHint: "Activé : les prix des produits incluent déjà la TVA — le panier et les commandes affichent le sous-total HT + la TVA (leur somme égale le prix du produit). Désactivé : la TVA s’ajoute aux prix saisis.",
  tvaRate: "Taux de TVA (%)",
  tvaRateHint: "Saisissez le pourcentage de TVA (0 – 100). Exemple : 15 pour 15 %.",
  savingTva: "Enregistrement…",
  taxReset: "Réinitialiser",
  taxSaveChanges: "Enregistrer les modifications",
  tvaLine: "TVA",
  tvaLineWithRate: "TVA ({rate} %)",
  taxExtraTitle: "Taxes supplémentaires",
  taxExtraHint: "Ajoutez des montants fixes au total de chaque commande tant qu’elles sont actives (ex. frais de service, frais d’expédition).",
  taxName: "Nom de la taxe",
  taxNamePlaceholder: "ex. Frais de service",
  taxAmount: "Montant",
  taxStatus: "Statut",
  taxActions: "Actions",
  taxActive: "Active",
  taxInactive: "Inactive",
  addTax: "Ajouter une taxe",
  saveTax: "Enregistrer la taxe",
  emptyTaxes: "Aucune taxe supplémentaire pour le moment.",
  taxDelete: "Supprimer",
  taxEdit: "Modifier",
  taxesLine: "Taxes",
  messages: messagesFr,
};
