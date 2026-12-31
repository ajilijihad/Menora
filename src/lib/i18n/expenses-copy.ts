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
  from: string;
  to: string;
  apply: string;
  searchPlaceholder: string;
  allCategories: string;
  allStatuses: string;
  filter: string;
  month: string;
  emptyInvoices: string;
  emptyFixed: string;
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
  noImage: "No image attached",
  frequency: "Frequency",
  startDate: "Start date",
  endDate: "End date",
  dueDay: "Due day",
  active: "Active",
  inactive: "Inactive",
  monthlyCost: "Monthly equivalent",
  monthInvoices: "Invoices in this period",
  unpaidTotal: "Unpaid balance",
  overdue: "Overdue",
  fixedMonthly: "Fixed costs in this period",
  payrollMonth: "Staff payroll",
  monthTotal: "Period total",
  from: "From",
  to: "To",
  apply: "Apply",
  searchPlaceholder: "Search by name, supplier, or number",
  allCategories: "All categories",
  allStatuses: "All statuses",
  filter: "Filter",
  month: "Month",
  emptyInvoices: "No invoices in this period.",
  emptyFixed: "No fixed expenses yet. Add rent, subscriptions, and other recurring costs.",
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
    plan_limit: "This plan has reached its expense limit.",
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
  noImage: "لا توجد صورة مرفقة",
  frequency: "التكرار",
  startDate: "تاريخ البداية",
  endDate: "تاريخ النهاية",
  dueDay: "يوم الاستحقاق",
  active: "نشط",
  inactive: "غير نشط",
  monthlyCost: "المعادل الشهري",
  monthInvoices: "فواتير هذه الفترة",
  unpaidTotal: "المتبقي غير المدفوع",
  overdue: "متأخر",
  fixedMonthly: "المصاريف الثابتة لهذه الفترة",
  payrollMonth: "رواتب العمال",
  monthTotal: "إجمالي الفترة",
  from: "من",
  to: "إلى",
  apply: "تطبيق",
  searchPlaceholder: "ابحث بالاسم أو المورد أو الرقم",
  allCategories: "كل التصنيفات",
  allStatuses: "كل الحالات",
  filter: "تصفية",
  month: "الشهر",
  emptyInvoices: "لا توجد فواتير في هذه الفترة.",
  emptyFixed: "لا توجد مصاريف ثابتة بعد. أضف الإيجار والاشتراكات والمصاريف المتكررة.",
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
    plan_limit: "وصلت هذه الخطة إلى حد المصروفات.",
    not_found: "السجل غير موجود.",
    save_failed: "تعذر الحفظ. حاول مرة أخرى.",
    image_failed: "تم حفظ الفاتورة، لكن تعذر رفع الصورة.",
    image_too_large: "يجب ألا يتجاوز حجم الصورة 1.5 ميغابايت.",
    image_type: "استخدم صورة JPG أو PNG أو WebP.",
    marked_paid: "تم تحديث حالة الدفع.",
  },
};

export const expensesCopyFr: ExpensesCopy = {
  title: "Factures et dépenses",
  description: "Suivez les coûts fixes tels que le loyer et les abonnements, et les factures d'exploitation telles que les produits frais, la viande et les fournitures.",
  overview: "Aperçu",
  invoices: "Factures",
  fixed: "Dépenses fixes",
  addInvoice: "Ajouter une facture",
  editInvoice: "Modifier la facture",
  addFixed: "Ajouter une dépense fixe",
  editFixed: "Modifier la dépense fixe",
  save: "Enregistrer",
  saving: "Enregistrement…",
  delete: "Supprimer",
  deleting: "Suppression…",
  cancel: "Annuler",
  deleteInvoiceTitle: "Supprimer cette facture ?",
  deleteInvoiceBody: "La facture et son image jointe seront supprimées.",
  deleteFixedTitle: "Supprimer cette dépense fixe ?",
  deleteFixedBody: "Ce coût récurrent sera retiré de la liste des dépenses.",
  name: "Nom",
  vendor: "Fournisseur",
  invoiceNumber: "Numéro de facture",
  category: "Catégorie",
  amount: "Montant",
  tax: "Taxe incluse",
  date: "Date",
  dueDate: "Date d'échéance",
  status: "Statut de paiement",
  method: "Mode de paiement",
  paidAmount: "Montant payé",
  notes: "Notes",
  image: "Image de la facture",
  imageHint: "JPG, PNG ou WebP. Maximum 1,5 Mo.",
  removeImage: "Retirer l'image",
  noImage: "Aucune image jointe",
  frequency: "Fréquence",
  startDate: "Date de début",
  endDate: "Date de fin",
  dueDay: "Jour d'échéance",
  active: "Actif",
  inactive: "Inactif",
  monthlyCost: "Équivalent mensuel",
  monthInvoices: "Factures de cette période",
  unpaidTotal: "Solde impayé",
  overdue: "En retard",
  fixedMonthly: "Coûts fixes de cette période",
  payrollMonth: "Paie du personnel",
  monthTotal: "Total de la période",
  from: "Du",
  to: "Au",
  apply: "Appliquer",
  searchPlaceholder: "Rechercher par nom, fournisseur ou numéro",
  allCategories: "Toutes les catégories",
  allStatuses: "Tous les statuts",
  filter: "Filtrer",
  month: "Mois",
  emptyInvoices: "Aucune facture sur cette période.",
  emptyFixed: "Aucune dépense fixe pour le moment. Ajoutez le loyer, les abonnements et les autres coûts récurrents.",
  markPaid: "Marquer comme payé",
  markUnpaid: "Marquer comme impayé",
  remaining: "Reste",
  actions: "Actions",
  open: "Ouvrir",
  invoiceCategories: {
    produce: "Légumes et produits frais",
    meat: "Viande et volaille",
    dairy: "Produits laitiers",
    bakery: "Boulangerie",
    beverages: "Boissons",
    supplies: "Fournitures",
    packaging: "Emballage",
    cleaning: "Nettoyage",
    equipment: "Équipement",
    utilities: "Charges",
    delivery: "Livraison",
    maintenance: "Entretien",
    other: "Autre",
  },
  fixedCategories: {
    rent: "Loyer",
    subscription: "Abonnement",
    utilities: "Charges",
    insurance: "Assurance",
    software: "Logiciels",
    maintenance: "Entretien",
    other: "Autre",
  },
  frequencies: {
    weekly: "Hebdomadaire",
    monthly: "Mensuel",
    quarterly: "Trimestriel",
    yearly: "Annuel",
  },
  statuses: {
    unpaid: "Impayé",
    partial: "Partiellement payé",
    paid: "Payé",
  },
  methods: {
    cash: "Espèces",
    card: "Carte",
    transfer: "Virement",
    other: "Autre",
  },
  messages: {
    saved: "Enregistré.",
    deleted: "Supprimé.",
    invalid: "Vérifiez les champs obligatoires et réessayez.",
    forbidden: "Vous n'avez pas l'autorisation de gérer les dépenses.",
    plan_limit: "Cette formule a atteint sa limite de dépenses.",
    not_found: "Cet enregistrement est introuvable.",
    save_failed: "Impossible d'enregistrer. Réessayez.",
    image_failed: "La facture a été enregistrée, mais l'image n'a pas pu être téléversée.",
    image_too_large: "L'image doit faire 1,5 Mo ou moins.",
    image_type: "Utilisez une image JPG, PNG ou WebP.",
    marked_paid: "Statut de paiement mis à jour.",
  },
};

export const expenseSuccessNotices = new Set<ExpenseMessageCode>(["saved", "deleted", "marked_paid"]);
