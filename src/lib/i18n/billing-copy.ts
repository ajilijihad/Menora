import type { EmailTemplateName } from "@/lib/email/messages";

export type BillingCopy = {
  title: string;
  description: string;
  current: string;
  status: string;
  period: string;
  openEnded: string;
  requested: string;
  products: string;
  businesses: string;
  themes: string;
  analytics: string;
  domains: string;
  domainsYes: string;
  domainsNo: string;
  choose: string;
  request: string;
  useFree: string;
  cancelPaid: string;
  upgradeTitle: string;
  upgradeDescription: string;
  upgradeAction: string;
  activate: string;
  renew: string;
  expire: string;
  cancel: string;
  price: string;
  active: string;
  payMonth: string;
  history: string;
  amountLabel: string;
  expiration: string;
  manualRenewal: string;
  refundDescription: string;
  paymentId: string;
  receipt: string;
  receiptNotice: string;
  businessName: string;
  paidAt: string;
  transactionReference: string;
  printReceipt: string;
  pageTitle: string;
  pageDescription: string;
  breadcrumbDashboard: string;
  noPaymentDue: string;
  billingPeriod: string;
  upgradeHint: string;
  managePlan: string;
  currentPlanAction: string;
  forever: string;
  perMonth: string;
  usageLine: string;
  oneBusiness: string;
  manyBusinesses: string;
  productLimit: string;
  categoryLimit: string;
  themeLimit: string;
  analyticsLimit: string;
  historyDescription: string;
  historyEmptyTitle: string;
  historyEmptyBody: string;
  refresh: string;
  date: string;
  descriptionColumn: string;
  oneMonth: string;
  supportTitle: string;
  supportBody: string;
  emailPreview: string;
  emailPreviewDescription: string;
  sendTest: string;
  emailStudio: {
    transactional: string;
    resendReady: string;
    resendMissingFrom: string;
    resendMissing: string;
    groups: { account: string; payments: string; reminders: string };
    templates: Record<EmailTemplateName, { name: string; description: string }>;
    preview: string;
    subject: string;
    refreshPreview: string;
    copySubject: string;
    copied: string;
    copyFailed: string;
    expand: string;
    collapse: string;
    sample: string;
    sampleNote: string;
    details: string;
    identifier: string;
    language: string;
    category: string;
    testSupport: string;
    yes: string;
    english: string;
    arabic: string;
    french: string;
    bothLanguages: string;
    recipient: string;
    recipientMissing: string;
    sending: string;
    confirmTitle: string;
    confirmBody: string;
    confirmSend: string;
    cancel: string;
  };
  paymentStatuses: {
    pending: string;
    completed: string;
    failed: string;
    refunded: string;
    canceled: string;
  };
  statuses: {
    pending: string;
    active: string;
    past_due: string;
    canceled: string;
    expired: string;
  };
  messages: {
    requested: string;
    saved: string;
    activated: string;
    renewed: string;
    expired: string;
    canceled: string;
    plan_invalid: string;
    forbidden: string;
    not_found: string;
    unconfigured: string;
    save_failed: string;
    paid: string;
    payment_failed: string;
    checkout_failed: string;
    live_not_released: string;
    checkout_canceled: string;
    refunded: string;
    test_sent: string;
    test_failed: string;
  };
};

export const billingCopyEn: BillingCopy = {
  title: "Plan",
  description: "Each payment covers one month. Menor does not bill the next month automatically. Opening the return page does not activate a plan.",
  current: "Current plan",
  status: "Status",
  period: "Current period",
  openEnded: "No expiration",
  requested: "Requested plan",
  products: "Products",
  businesses: "Businesses",
  themes: "Layouts",
  analytics: "Analytics retention",
  domains: "Custom domains",
  domainsYes: "Included",
  domainsNo: "Not included",
  choose: "Available plans",
  request: "Request this plan",
  useFree: "Use Free",
  cancelPaid: "Return to Free",
  upgradeTitle: "Plan limit reached",
  upgradeDescription: "This action is above the current plan. Pay for one month of a higher plan on the billing page.",
  upgradeAction: "View plans",
  activate: "Activate request",
  renew: "Renew one month",
  expire: "Mark expired",
  cancel: "Cancel",
  price: "Price in minor units",
  active: "Active in the catalog",
  payMonth: "Pay for one month",
  history: "Payment history",
  amountLabel: "Amount",
  expiration: "Expiration",
  manualRenewal: "Pay again before the expiration date to keep a paid plan.",
  refundDescription: "Refunds the full stored amount for one completed PayPal payment and shortens the month that payment granted.",
  paymentId: "Payment id",
  receipt: "Payment receipt",
  receiptNotice: "This is a payment receipt for your records. It is not a tax invoice.",
  businessName: "Business",
  paidAt: "Payment date",
  transactionReference: "Transaction reference",
  printReceipt: "Print receipt",
  pageTitle: "Billing & subscription",
  pageDescription: "One subscription covers your account. Every business you add, up to the plan limit, gets the same features. When the subscription ends or you cancel it, every business returns to Free.",
  breadcrumbDashboard: "Dashboard",
  noPaymentDue: "No payment due",
  billingPeriod: "Billing period",
  upgradeHint: "Upgrade whenever you're ready.",
  managePlan: "Manage plan",
  currentPlanAction: "Current plan",
  forever: "forever",
  perMonth: "/ month",
  usageLine: "{used} of {limit}",
  oneBusiness: "1 business on your account",
  manyBusinesses: "Up to {count} businesses, each with these features",
  productLimit: "Up to {count} products on each business",
  categoryLimit: "Up to {count} categories on each business",
  themeLimit: "{count} menu layouts on each business",
  analyticsLimit: "{count} days of analytics on each business",
  historyDescription: "Your completed payments and receipts will appear here.",
  historyEmptyTitle: "No payments yet",
  historyEmptyBody: "Your completed payments and receipts will appear here.",
  refresh: "Refresh",
  date: "Date",
  descriptionColumn: "Description",
  oneMonth: "One month",
  supportTitle: "Need help with billing?",
  supportBody: "If you have any questions about your subscription or payments, our support team is here to help.",
  emailPreview: "Email templates",
  emailPreviewDescription: "Preview, review, and test transactional emails sent by Menor.",
  sendTest: "Send test email",
  emailStudio: {
    transactional: "Transactional",
    resendReady: "Resend is configured",
    resendMissingFrom: "Resend from address is missing",
    resendMissing: "Resend is not configured",
    groups: { account: "Account", payments: "Payments", reminders: "Subscription reminders" },
    templates: {
      welcome: { name: "Welcome email", description: "Sent when an account is ready." },
      payment_receipt: { name: "Payment receipt", description: "Sent after a successful payment." },
      renewal_confirmation: { name: "Renewal confirmation", description: "Sent when a subscription is renewed." },
      payment_failed: { name: "Payment failed", description: "Sent when a payment is not completed." },
      reminder_7: { name: "Reminder — 7 days", description: "Sent 7 days before expiration." },
      reminder_3: { name: "Reminder — 3 days", description: "Sent 3 days before expiration." },
      reminder_1: { name: "Reminder — 1 day", description: "Sent 1 day before expiration." },
      subscription_expired: { name: "Subscription expired", description: "Sent when a paid period ends." },
    },
    preview: "Preview",
    subject: "Email subject",
    refreshPreview: "Refresh",
    copySubject: "Copy subject",
    copied: "Subject copied",
    copyFailed: "Could not copy the subject",
    expand: "Expand",
    collapse: "Close",
    sample: "Sample data",
    sampleNote: "This preview uses sample details. It is not a customer record.",
    details: "Details",
    identifier: "Template identifier",
    language: "Language",
    category: "Category",
    testSupport: "Supports test email",
    yes: "Yes",
    english: "English",
    arabic: "العربية",
    french: "Français",
    bothLanguages: "EN · AR · FR",
    recipient: "The test email is sent only to {email}.",
    recipientMissing: "Add an email to your administrator account before sending a test.",
    sending: "Sending…",
    confirmTitle: "Send this test email?",
    confirmBody: "{template} in {language} will be sent to {email}.",
    confirmSend: "Send test",
    cancel: "Cancel",
  },
  paymentStatuses: {
    pending: "Pending",
    completed: "Paid",
    failed: "Failed",
    refunded: "Refunded",
    canceled: "Cancelled",
  },
  statuses: {
    pending: "Pending",
    active: "Active",
    past_due: "Past due",
    canceled: "Cancelled",
    expired: "Expired",
  },
  messages: {
    requested: "The paid plan was requested. It stays inactive until a verified payment or an administrator activates it.",
    saved: "The plan was saved.",
    activated: "The requested plan is now active for one month.",
    renewed: "The paid plan was renewed for one month. No payment was collected.",
    expired: "The subscription is expired. Paid limits no longer apply.",
    canceled: "The paid plan was cancelled. Every business on the account is on Free.",
    plan_invalid: "That plan change is not available.",
    forbidden: "You do not have permission to change this plan.",
    not_found: "That subscription is not available.",
    unconfigured: "Billing storage is not configured in this environment yet.",
    save_failed: "We could not save that billing change. Try again.",
    paid: "Payment received. This plan is active for one month.",
    payment_failed: "The payment was not completed. The plan was not extended.",
    checkout_failed: "PayPal did not start this checkout. No plan was changed.",
    live_not_released: "Live PayPal payments are not enabled. Sandbox is the development environment.",
    checkout_canceled: "The checkout was cancelled. No plan was changed.",
    refunded: "The payment was refunded and the granted month was removed.",
    test_sent: "The test email was sent.",
    test_failed: "The test email was not sent.",
  },
};

export const billingCopyAr: BillingCopy = {
  title: "الخطة",
  description: "كل دفعة تغطي شهرًا واحدًا. لا يخصم مينور الشهر التالي تلقائيًا. فتح صفحة العودة لا يفعّل الخطة.",
  current: "الخطة الحالية",
  status: "الحالة",
  period: "الفترة الحالية",
  openEnded: "بلا تاريخ انتهاء",
  requested: "الخطة المطلوبة",
  products: "المنتجات",
  businesses: "الأعمال",
  themes: "التخطيطات",
  analytics: "مدة الاحتفاظ بالتحليلات",
  domains: "النطاقات الخاصة",
  domainsYes: "مشمولة",
  domainsNo: "غير مشمولة",
  choose: "الخطط المتاحة",
  request: "طلب هذه الخطة",
  useFree: "استخدام المجانية",
  cancelPaid: "العودة إلى المجانية",
  upgradeTitle: "تم بلوغ حد الخطة",
  upgradeDescription: "هذا الإجراء أعلى من الخطة الحالية. ادفع شهرًا واحدًا من خطة أعلى في صفحة الفوترة.",
  upgradeAction: "عرض الخطط",
  activate: "تفعيل الطلب",
  renew: "تجديد شهر واحد",
  expire: "تعليمها منتهية",
  cancel: "إلغاء",
  price: "السعر بالوحدة الصغرى",
  active: "ظاهرة في قائمة الخطط",
  payMonth: "ادفع لشهر واحد",
  history: "سجل الدفعات",
  amountLabel: "المبلغ",
  expiration: "تاريخ الانتهاء",
  manualRenewal: "ادفع مرة أخرى قبل تاريخ الانتهاء للإبقاء على الخطة المدفوعة.",
  refundDescription: "يسترد المبلغ المحفوظ كاملًا لدفعة PayPal مكتملة ويقصّر الشهر الذي منحته تلك الدفعة.",
  paymentId: "معرّف الدفعة",
  receipt: "إيصال دفع",
  receiptNotice: "هذا إيصال دفع لسجلاتك. ليس فاتورة ضريبية.",
  businessName: "العمل",
  paidAt: "تاريخ الدفع",
  transactionReference: "مرجع العملية",
  printReceipt: "طباعة الإيصال",
  pageTitle: "الاشتراك والفوترة",
  pageDescription: "اشتراك واحد يغطي حسابك. كل نشاط تضيفه، حتى حد الخطة، يحصل على المميزات نفسها. عند انتهاء الاشتراك أو إلغائه تعود كل النشاطات إلى الخطة المجانية.",
  breadcrumbDashboard: "لوحة الحساب",
  noPaymentDue: "لا توجد دفعة مستحقة",
  billingPeriod: "فترة الفوترة",
  upgradeHint: "يمكنك الترقية عندما تكون جاهزًا.",
  managePlan: "إدارة الخطة",
  currentPlanAction: "الخطة الحالية",
  forever: "مدى الحياة",
  perMonth: "/ شهر",
  usageLine: "{used} من {limit}",
  oneBusiness: "نشاط واحد في حسابك",
  manyBusinesses: "حتى {count} نشاطات، ولكل منها هذه المميزات",
  productLimit: "حتى {count} منتج في كل نشاط",
  categoryLimit: "حتى {count} صنف في كل نشاط",
  themeLimit: "{count} تخطيطات في كل نشاط",
  analyticsLimit: "{count} يومًا من التحليلات لكل نشاط",
  historyDescription: "ستظهر هنا الدفعات المكتملة والإيصالات.",
  historyEmptyTitle: "لا توجد دفعات بعد",
  historyEmptyBody: "ستظهر هنا الدفعات المكتملة والإيصالات.",
  refresh: "تحديث",
  date: "التاريخ",
  descriptionColumn: "الوصف",
  oneMonth: "شهر واحد",
  supportTitle: "تحتاج مساعدة في الفوترة؟",
  supportBody: "إذا كان لديك سؤال عن الاشتراك أو الدفعات، ففريق الدعم جاهز للمساعدة.",
  emailPreview: "قوالب البريد",
  emailPreviewDescription: "عاين وراجع واختبر رسائل المعاملات التي يرسلها مينور.",
  sendTest: "إرسال بريد تجريبي",
  emailStudio: {
    transactional: "معاملات",
    resendReady: "Resend مُعد",
    resendMissingFrom: "عنوان المرسل في Resend غير موجود",
    resendMissing: "Resend غير مُعد",
    groups: { account: "الحساب", payments: "المدفوعات", reminders: "تذكيرات الاشتراك" },
    templates: {
      welcome: { name: "رسالة الترحيب", description: "تُرسل عندما يصبح الحساب جاهزًا." },
      payment_receipt: { name: "إيصال الدفع", description: "تُرسل بعد دفعة ناجحة." },
      renewal_confirmation: { name: "تأكيد التجديد", description: "تُرسل عند تجديد الاشتراك." },
      payment_failed: { name: "فشل الدفع", description: "تُرسل عندما لا تكتمل الدفعة." },
      reminder_7: { name: "تذكير — 7 أيام", description: "تُرسل قبل 7 أيام من الانتهاء." },
      reminder_3: { name: "تذكير — 3 أيام", description: "تُرسل قبل 3 أيام من الانتهاء." },
      reminder_1: { name: "تذكير — يوم واحد", description: "تُرسل قبل يوم من الانتهاء." },
      subscription_expired: { name: "انتهى الاشتراك", description: "تُرسل عند انتهاء الفترة المدفوعة." },
    },
    preview: "المعاينة",
    subject: "موضوع الرسالة",
    refreshPreview: "تحديث",
    copySubject: "نسخ الموضوع",
    copied: "تم نسخ الموضوع",
    copyFailed: "تعذر نسخ الموضوع",
    expand: "توسيع",
    collapse: "إغلاق",
    sample: "بيانات تجريبية",
    sampleNote: "تستخدم هذه المعاينة تفاصيل تجريبية. ليست سجل عميل.",
    details: "التفاصيل",
    identifier: "معرّف القالب",
    language: "اللغة",
    category: "الفئة",
    testSupport: "يدعم البريد التجريبي",
    yes: "نعم",
    english: "English",
    arabic: "العربية",
    french: "Français",
    bothLanguages: "EN · AR · FR",
    recipient: "يصل البريد التجريبي إلى {email} فقط.",
    recipientMissing: "أضف بريدًا إلى حساب المسؤول قبل إرسال تجربة.",
    sending: "جارٍ الإرسال…",
    confirmTitle: "إرسال هذا البريد التجريبي؟",
    confirmBody: "سيُرسل {template} باللغة {language} إلى {email}.",
    confirmSend: "إرسال التجربة",
    cancel: "إلغاء",
  },
  paymentStatuses: {
    pending: "قيد الانتظار",
    completed: "مدفوعة",
    failed: "فشلت",
    refunded: "مستردة",
    canceled: "ملغاة",
  },
  statuses: {
    pending: "قيد الانتظار",
    active: "نشطة",
    past_due: "متأخرة",
    canceled: "ملغاة",
    expired: "منتهية",
  },
  messages: {
    requested: "طُلبت الخطة المدفوعة. تبقى غير مفعّلة إلى أن تؤكد دفعة أو يفعّلها مسؤول.",
    saved: "تم حفظ الخطة.",
    activated: "أصبحت الخطة المطلوبة نشطة لشهر واحد.",
    renewed: "تم تجديد الخطة المدفوعة لشهر واحد. لم يُحصَّل أي مبلغ.",
    expired: "انتهى الاشتراك. لم تعد حدود الخطة المدفوعة سارية.",
    canceled: "أُلغيت الخطة المدفوعة. كل النشاطات في الحساب على الخطة المجانية.",
    plan_invalid: "تغيير الخطة هذا غير متاح.",
    forbidden: "ليست لديك صلاحية لتغيير هذه الخطة.",
    not_found: "هذا الاشتراك غير متاح.",
    unconfigured: "تخزين الفوترة غير مُعد في هذه البيئة بعد.",
    save_failed: "تعذر حفظ تغيير الفوترة. حاول مرة أخرى.",
    paid: "تم استلام الدفعة. هذه الخطة نشطة لشهر واحد.",
    payment_failed: "لم تكتمل الدفعة. لم تُمدَّد الخطة.",
    checkout_failed: "لم يبدأ PayPal عملية الدفع. لم تتغير الخطة.",
    live_not_released: "دفعات PayPal الحقيقية غير مفعّلة. بيئة التطوير هي Sandbox.",
    checkout_canceled: "أُلغيت عملية الدفع. لم تتغير الخطة.",
    refunded: "تم استرداد الدفعة وأُزيل الشهر الذي منحته.",
    test_sent: "تم إرسال البريد التجريبي.",
    test_failed: "لم يُرسل البريد التجريبي.",
  },
};

export const billingCopyFr: BillingCopy = {
  title: "Formule",
  description: "Chaque paiement couvre un mois. Menor ne facture pas le mois suivant automatiquement. L'ouverture de la page de retour n'active pas une formule.",
  current: "Formule actuelle",
  status: "Statut",
  period: "Période actuelle",
  openEnded: "Sans date d'expiration",
  requested: "Formule demandée",
  products: "Produits",
  businesses: "Établissements",
  themes: "Mises en page",
  analytics: "Conservation des analyses",
  domains: "Domaines personnalisés",
  domainsYes: "Inclus",
  domainsNo: "Non inclus",
  choose: "Formules disponibles",
  request: "Demander cette formule",
  useFree: "Utiliser Gratuit",
  cancelPaid: "Revenir à Gratuit",
  upgradeTitle: "Limite de la formule atteinte",
  upgradeDescription: "Cette action dépasse la formule actuelle. Payez un mois d'une formule supérieure sur la page de facturation.",
  upgradeAction: "Voir les formules",
  activate: "Activer la demande",
  renew: "Renouveler un mois",
  expire: "Marquer comme expirée",
  cancel: "Annuler",
  price: "Prix en unités mineures",
  active: "Active dans le catalogue",
  payMonth: "Payer un mois",
  history: "Historique des paiements",
  amountLabel: "Montant",
  expiration: "Expiration",
  manualRenewal: "Payez à nouveau avant la date d'expiration pour conserver une formule payante.",
  refundDescription: "Rembourse le montant enregistré en totalité pour un paiement PayPal abouti et raccourcit le mois accordé par ce paiement.",
  paymentId: "Identifiant du paiement",
  receipt: "Reçu de paiement",
  receiptNotice: "Ceci est un reçu de paiement pour vos archives. Ce n'est pas une facture fiscale.",
  businessName: "Établissement",
  paidAt: "Date de paiement",
  transactionReference: "Référence de la transaction",
  printReceipt: "Imprimer le reçu",
  pageTitle: "Facturation et abonnement",
  pageDescription: "Un seul abonnement couvre votre compte. Chaque établissement que vous ajoutez, jusqu'à la limite de la formule, bénéficie des mêmes fonctionnalités. Lorsque l'abonnement se termine ou que vous l'annulez, chaque établissement revient à Gratuit.",
  breadcrumbDashboard: "Tableau de bord",
  noPaymentDue: "Aucun paiement dû",
  billingPeriod: "Période de facturation",
  upgradeHint: "Passez à une formule supérieure quand vous le souhaitez.",
  managePlan: "Gérer la formule",
  currentPlanAction: "Formule actuelle",
  forever: "à vie",
  perMonth: "/ mois",
  usageLine: "{used} sur {limit}",
  oneBusiness: "1 établissement sur votre compte",
  manyBusinesses: "Jusqu'à {count} établissements, chacun avec ces fonctionnalités",
  productLimit: "Jusqu'à {count} produits sur chaque établissement",
  categoryLimit: "Jusqu'à {count} catégories sur chaque établissement",
  themeLimit: "{count} mises en page de menu sur chaque établissement",
  analyticsLimit: "{count} jours d'analyses sur chaque établissement",
  historyDescription: "Vos paiements aboutis et vos reçus apparaîtront ici.",
  historyEmptyTitle: "Aucun paiement pour le moment",
  historyEmptyBody: "Vos paiements aboutis et vos reçus apparaîtront ici.",
  refresh: "Actualiser",
  date: "Date",
  descriptionColumn: "Description",
  oneMonth: "Un mois",
  supportTitle: "Besoin d'aide pour la facturation ?",
  supportBody: "Si vous avez des questions sur votre abonnement ou vos paiements, notre équipe d'assistance est là pour vous aider.",
  emailPreview: "Modèles d'e-mail",
  emailPreviewDescription: "Prévisualisez, relisez et testez les e-mails transactionnels envoyés par Menor.",
  sendTest: "Envoyer un e-mail de test",
  emailStudio: {
    transactional: "Transactionnel",
    resendReady: "Resend est configuré",
    resendMissingFrom: "L'adresse d'expéditeur Resend est manquante",
    resendMissing: "Resend n'est pas configuré",
    groups: { account: "Compte", payments: "Paiements", reminders: "Rappels d'abonnement" },
    templates: {
      welcome: { name: "E-mail de bienvenue", description: "Envoyé lorsqu'un compte est prêt." },
      payment_receipt: { name: "Reçu de paiement", description: "Envoyé après un paiement réussi." },
      renewal_confirmation: { name: "Confirmation de renouvellement", description: "Envoyé lorsqu'un abonnement est renouvelé." },
      payment_failed: { name: "Paiement échoué", description: "Envoyé lorsqu'un paiement n'est pas abouti." },
      reminder_7: { name: "Rappel — 7 jours", description: "Envoyé 7 jours avant l'expiration." },
      reminder_3: { name: "Rappel — 3 jours", description: "Envoyé 3 jours avant l'expiration." },
      reminder_1: { name: "Rappel — 1 jour", description: "Envoyé 1 jour avant l'expiration." },
      subscription_expired: { name: "Abonnement expiré", description: "Envoyé lorsqu'une période payante se termine." },
    },
    preview: "Aperçu",
    subject: "Objet de l'e-mail",
    refreshPreview: "Actualiser",
    copySubject: "Copier l'objet",
    copied: "Objet copié",
    copyFailed: "Impossible de copier l'objet",
    expand: "Développer",
    collapse: "Fermer",
    sample: "Données d'exemple",
    sampleNote: "Cet aperçu utilise des détails d'exemple. Ce n'est pas un dossier client.",
    details: "Détails",
    identifier: "Identifiant du modèle",
    language: "Langue",
    category: "Catégorie",
    testSupport: "Prend en charge l'e-mail de test",
    yes: "Oui",
    english: "English",
    arabic: "العربية",
    french: "Français",
    bothLanguages: "EN · AR · FR",
    recipient: "L'e-mail de test est envoyé uniquement à {email}.",
    recipientMissing: "Ajoutez un e-mail à votre compte administrateur avant d'envoyer un test.",
    sending: "Envoi…",
    confirmTitle: "Envoyer cet e-mail de test ?",
    confirmBody: "{template} en {language} sera envoyé à {email}.",
    confirmSend: "Envoyer le test",
    cancel: "Annuler",
  },
  paymentStatuses: {
    pending: "En attente",
    completed: "Payé",
    failed: "Échoué",
    refunded: "Remboursé",
    canceled: "Annulé",
  },
  statuses: {
    pending: "En attente",
    active: "Actif",
    past_due: "En retard",
    canceled: "Annulé",
    expired: "Expiré",
  },
  messages: {
    requested: "La formule payante a été demandée. Elle reste inactive jusqu'à un paiement vérifié ou une activation par un administrateur.",
    saved: "La formule a été enregistrée.",
    activated: "La formule demandée est désormais active pour un mois.",
    renewed: "La formule payante a été renouvelée pour un mois. Aucun paiement n'a été prélevé.",
    expired: "L'abonnement a expiré. Les limites payantes ne s'appliquent plus.",
    canceled: "La formule payante a été annulée. Chaque établissement du compte est sur Gratuit.",
    plan_invalid: "Ce changement de formule n'est pas disponible.",
    forbidden: "Vous n'avez pas l'autorisation de modifier cette formule.",
    not_found: "Cet abonnement n'est pas disponible.",
    unconfigured: "Le stockage de facturation n'est pas encore configuré dans cet environnement.",
    save_failed: "Nous n'avons pas pu enregistrer ce changement de facturation. Réessayez.",
    paid: "Paiement reçu. Cette formule est active pour un mois.",
    payment_failed: "Le paiement n'a pas été abouti. La formule n'a pas été prolongée.",
    checkout_failed: "PayPal n'a pas démarré ce paiement. Aucune formule n'a été modifiée.",
    live_not_released: "Les paiements PayPal en production ne sont pas activés. Sandbox est l'environnement de développement.",
    checkout_canceled: "Le paiement a été annulé. Aucune formule n'a été modifiée.",
    refunded: "Le paiement a été remboursé et le mois accordé a été retiré.",
    test_sent: "L'e-mail de test a été envoyé.",
    test_failed: "L'e-mail de test n'a pas été envoyé.",
  },
};
