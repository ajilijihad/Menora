import type { ExpenseMessageCode } from "@/lib/expenses/schema";

export type ExpensesCopy = {
  title: string;
  description: string;
  overview: string;
  invoices: string;
  fixed: string;
  addInvoice: string;
  editInvoice: string;
  addFixed: string;
  editFixed: string;
  save: string;
  saving: string;
  delete: string;
  deleting: string;
  cancel: string;
  deleteInvoiceTitle: string;
  deleteInvoiceBody: string;
  deleteFixedTitle: string;
  deleteFixedBody: string;
  name: string;
  vendor: string;
  invoiceNumber: string;
  category: string;
  amount: string;
  tax: string;
  date: string;
  dueDate: string;
  status: string;
  method: string;
  paidAmount: string;
  notes: string;
  image: string;
  imageHint: string;
  removeImage: string;
  viewImage: string;
  noImage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  dueDay: string;
  active: string;
  inactive: string;
  monthlyCost: string;
  monthInvoices: string;
  unpaidTotal: string;
  overdue: string;
  fixedMonthly: string;
  payrollMonth: string;
  monthTotal: string;
  byCategory: string;
  searchPlaceholder: string;
  allCategories: string;
  allStatuses: string;
  filter: string;
  month: string;
  emptyInvoices: string;
  emptyFixed: string;
  emptyCategories: string;
  markPaid: string;
  markUnpaid: string;
  remaining: string;
  actions: string;
  open: string;
  invoiceCategories: Record<string, string>;
  fixedCategories: Record<string, string>;
  frequencies: Record<string, string>;
  statuses: Record<string, string>;
  methods: Record<string, string>;
  messages: Record<ExpenseMessageCode, string>;
};

export const expensesCopyEn: ExpensesCopy = {
  title: "Invoices and expenses",
  description: "Track fixed costs such as rent and subscriptions, and operating invoices such as produce, meat, and supplies.",
  overview: "Overview",
  invoices: "Invoices",
  fixed: "Fixed expenses",
  addInvoice: "Add invoice",
  editInvoice: "Edit invoice",
  addFixed: "Add fixed expense",
  editFixed: "Edit fixed expense",
  save: "Save",
  saving: "Saving…",
  delete: "Delete",
  deleting: "Deleting…",
  cancel: "Cancel",
  deleteInvoiceTitle: "Delete this invoice?",
  deleteInvoiceBody: "The invoice and its attached image will be removed.",
  deleteFixedTitle: "Delete this fixed expense?",
  deleteFixedBody: "This recurring cost will be removed from the expense list.",
  name: "Name",
  vendor: "Supplier",
  invoiceNumber: "Invoice number",
  category: "Category",
  amount: "Amount",
  tax: "Tax included",
  date: "Date",
  dueDate: "Due date",
  status: "Payment status",
  method: "Payment method",
  paidAmount: "Amount paid",
  notes: "Notes",
  image: "Invoice image",
  imageHint: "JPG, PNG, or WebP. Maximum 1.5 MB.",
  removeImage: "Remove image",
  viewImage: "View image",
  noImage: "No image attached",
  frequency: "Frequency",
  startDate: "Start date",
  endDate: "End date",
  dueDay: "Due day",
  active: "Active",
  inactive: "Inactive",
  monthlyCost: "Monthly equivalent",
  monthInvoices: "This month invoices",
  unpaidTotal: "Unpaid balance",
  overdue: "Overdue",
  fixedMonthly: "Fixed costs this month",
  payrollMonth: "Staff payroll",
  monthTotal: "Month total",
  byCategory: "Invoices by category",
  searchPlaceholder: "Search by name, supplier, or number",
  allCategories: "All categories",
  allStatuses: "All statuses",
  filter: "Filter",
  month: "Month",
  emptyInvoices: "No invoices for this month.",
  emptyFixed: "No fixed expenses yet. Add rent, subscriptions, and other recurring costs.",
  emptyCategories: "No invoice spending in this month.",
  markPaid: "Mark paid",
  markUnpaid: "Mark unpaid",
  remaining: "Remaining",
  actions: "Actions",
  open: "Open",
  invoiceCategories: {
    produce: "Vegetables and produce",
    meat: "Meat and poultry",
    dairy: "Dairy",
    bakery: "Bakery",
    beverages: "Beverages",
    supplies: "Supplies",
    packaging: "Packaging",
    cleaning: "Cleaning",
    equipment: "Equipment",
    utilities: "Utilities",
    delivery: "Delivery",
    maintenance: "Maintenance",
    other: "Other",
  },
  fixedCategories: {
    rent: "Rent",
    subscription: "Subscription",
    utilities: "Utilities",
    insurance: "Insurance",
    software: "Software",
    maintenance: "Maintenance",
    other: "Other",
  },
  frequencies: {
    weekly: "Weekly",
    monthly: "Monthly",
    quarterly: "Quarterly",
    yearly: "Yearly",
  },
  statuses: {
    unpaid: "Unpaid",
    partial: "Partially paid",
    paid: "Paid",
  },
  methods: {
    cash: "Cash",
    card: "Card",
    transfer: "Transfer",
    other: "Other",
  },
  messages: {
    saved: "Saved.",
    deleted: "Deleted.",
    invalid: "Check the required fields and try again.",
    forbidden: "You do not have permission to manage expenses.",
    not_found: "That record was not found.",
    save_failed: "Could not save. Try again.",
    image_failed: "The invoice was saved, but the image could not be uploaded.",
    image_too_large: "The image must be 1.5 MB or smaller.",
    image_type: "Use a JPG, PNG, or WebP image.",
    marked_paid: "Payment status updated.",
  },
};

export const expensesCopyAr: ExpensesCopy = {
  title: "الفواتير والمصاريف",
  description: "تابع المصاريف الثابتة مثل الإيجار والاشتراكات، وفواتير التشغيل مثل الخضروات واللحم والمستلزمات.",
  overview: "نظرة عامة",
  invoices: "الفواتير",
  fixed: "المصاريف الثابتة",
  addInvoice: "إضافة فاتورة",
  editInvoice: "تعديل الفاتورة",
  addFixed: "إضافة مصروف ثابت",
  editFixed: "تعديل المصروف الثابت",
  save: "حفظ",
  saving: "جار الحفظ…",
  delete: "حذف",
  deleting: "جار الحذف…",
  cancel: "إلغاء",
  deleteInvoiceTitle: "حذف هذه الفاتورة؟",
  deleteInvoiceBody: "سيتم حذف الفاتورة والصورة المرفقة بها.",
  deleteFixedTitle: "حذف هذا المصروف الثابت؟",
  deleteFixedBody: "سيتم حذف هذا المصروف المتكرر من القائمة.",
  name: "الاسم",
  vendor: "المورد",
  invoiceNumber: "رقم الفاتورة",
  category: "التصنيف",
  amount: "المبلغ",
  tax: "الضريبة المشمولة",
  date: "التاريخ",
  dueDate: "تاريخ الاستحقاق",
  status: "حالة الدفع",
  method: "طريقة الدفع",
  paidAmount: "المبلغ المدفوع",
  notes: "ملاحظات",
  image: "صورة الفاتورة",
  imageHint: "JPG أو PNG أو WebP. الحد الأقصى 1.5 ميغابايت.",
  removeImage: "إزالة الصورة",
  viewImage: "عرض الصورة",
  noImage: "لا توجد صورة مرفقة",
  frequency: "التكرار",
  startDate: "تاريخ البداية",
  endDate: "تاريخ النهاية",
  dueDay: "يوم الاستحقاق",
  active: "نشط",
  inactive: "غير نشط",
  monthlyCost: "المعادل الشهري",
  monthInvoices: "فواتير هذا الشهر",
  unpaidTotal: "المتبقي غير المدفوع",
  overdue: "متأخر",
  fixedMonthly: "المصاريف الثابتة لهذا الشهر",
  payrollMonth: "رواتب العمال",
  monthTotal: "إجمالي الشهر",
  byCategory: "الفواتير حسب التصنيف",
  searchPlaceholder: "ابحث بالاسم أو المورد أو الرقم",
  allCategories: "كل التصنيفات",
  allStatuses: "كل الحالات",
  filter: "تصفية",
  month: "الشهر",
  emptyInvoices: "لا توجد فواتير لهذا الشهر.",
  emptyFixed: "لا توجد مصاريف ثابتة بعد. أضف الإيجار والاشتراكات والمصاريف المتكررة.",
  emptyCategories: "لا توجد مصروفات فواتير في هذا الشهر.",
  markPaid: "تعليم كمدفوع",
  markUnpaid: "تعليم كغير مدفوع",
  remaining: "المتبقي",
  actions: "إجراءات",
  open: "فتح",
  invoiceCategories: {
    produce: "خضروات ومنتجات طازجة",
    meat: "لحم ودواجن",
    dairy: "ألبان",
    bakery: "مخبوزات",
    beverages: "مشروبات",
    supplies: "مستلزمات",
    packaging: "تغليف",
    cleaning: "تنظيف",
    equipment: "معدات",
    utilities: "مرافق",
    delivery: "توصيل",
    maintenance: "صيانة",
    other: "أخرى",
  },
  fixedCategories: {
    rent: "إيجار",
    subscription: "اشتراك",
    utilities: "مرافق",
    insurance: "تأمين",
    software: "برمجيات",
    maintenance: "صيانة",
    other: "أخرى",
  },
  frequencies: {
    weekly: "أسبوعي",
    monthly: "شهري",
    quarterly: "ربع سنوي",
    yearly: "سنوي",
  },
  statuses: {
    unpaid: "غير مدفوعة",
    partial: "مدفوعة جزئيًا",
    paid: "مدفوعة",
  },
  methods: {
    cash: "نقدًا",
    card: "بطاقة",
    transfer: "تحويل",
    other: "أخرى",
  },
  messages: {
    saved: "تم الحفظ.",
    deleted: "تم الحذف.",
    invalid: "تحقق من الحقول المطلوبة ثم أعد المحاولة.",
    forbidden: "ليست لديك صلاحية إدارة المصاريف.",
    not_found: "السجل غير موجود.",
    save_failed: "تعذر الحفظ. حاول مرة أخرى.",
    image_failed: "تم حفظ الفاتورة، لكن تعذر رفع الصورة.",
    image_too_large: "يجب ألا يتجاوز حجم الصورة 1.5 ميغابايت.",
    image_type: "استخدم صورة JPG أو PNG أو WebP.",
    marked_paid: "تم تحديث حالة الدفع.",
  },
};

export const expenseSuccessNotices = new Set<ExpenseMessageCode>(["saved", "deleted", "marked_paid"]);
