export type InsightsCopy = {
  analytics: string;
  analyticsDescription: string;
  privacy: string;
  rangeInvalid: string;
  vsPrevious: string;
  days7: string;
  days30: string;
  days90: string;
  dailyTitle: string;
  exportCsv: string;
  productsEmptyTitle: string;
  productsEmptyBody: string;
  categoriesEmptyTitle: string;
  categoriesEmptyBody: string;
  breakdownEmpty: string;
  deviceNote: string;
  sourceNote: string;
  domain: string;
  domainDescription: string;
  from: string;
  to: string;
  apply: string;
  menuViews: string;
  productViews: string;
  byDay: string;
  byDevice: string;
  byReferrer: string;
  products: string;
  categories: string;
  empty: string;
  retention: string;
  day: string;
  views: string;
  previous: string;
  next: string;
  devices: Record<"mobile" | "tablet" | "desktop" | "unknown", string>;
  sources: Record<"direct" | "search" | "social" | "other", string>;
  hostname: string;
  connectTitle: string;
  connectDescription: string;
  hostnameHint: string;
  adding: string;
  checking: string;
  learnMore: string;
  statusTitle: string;
  noDomainTitle: string;
  notConfigured: string;
  viewPlans: string;
  premiumTitle: string;
  dnsTitle: string;
  dnsIntro: string;
  dnsEmpty: string;
  dnsWait: string;
  recordType: string;
  recordHost: string;
  recordValue: string;
  copyValue: string;
  copied: string;
  visit: string;
  verifiedAt: string;
  lastChecked: string;
  stepsTitle: string;
  steps: {
    add: string;
    addHint: string;
    dns: string;
    dnsHint: string;
    verify: string;
    verifyHint: string;
    serve: string;
    serveHint: string;
  };
  stepNeedsHost: string;
  sslHonest: string;
  helpTitle: string;
  helpItems: string[];
  domainId: string;
  submit: string;
  check: string;
  remove: string;
  confirmRemove: string;
  status: string;
  statuses: Record<"pending" | "verified" | "active" | "disabled", string>;
  locked: string;
  lockedDescription: string;
  none: string;
  routingTitle: string;
  routingBody: string;
  certificateTitle: string;
  certificateBody: string;
  activationTitle: string;
  activationBody: string;
  verifiedNote: string;
  activeNote: string;
  notices: Record<string, string>;
};

export const insightsCopyEn: InsightsCopy = {
  analytics: "Analytics",
  analyticsDescription: "Track how people view your menu and discover your most popular items.",
  privacy: "Visitor addresses are not stored or shown.",
  rangeInvalid: "The start date must be on or before the end date, inside this plan’s analytics window.",
  vsPrevious: "vs previous {count} days",
  days7: "7 days",
  days30: "30 days",
  days90: "90 days",
  dailyTitle: "Daily statistics",
  exportCsv: "Export",
  productsEmptyTitle: "No product views yet",
  productsEmptyBody: "Products will appear here when visitors view them from your menu.",
  categoriesEmptyTitle: "No category views yet",
  categoriesEmptyBody: "Categories will appear here when visitors view products in them.",
  breakdownEmpty: "No menu views in this range.",
  deviceNote: "Counted from menu views.",
  sourceNote: "Counted from menu views. A visit with no referrer is Direct.",
  domain: "Custom domain",
  domainDescription: "Connect your own domain to give your restaurant menu a professional address.",
  from: "From",
  to: "To",
  apply: "Apply",
  menuViews: "Menu views",
  productViews: "Product views",
  byDay: "Views by day",
  byDevice: "Device breakdown",
  byReferrer: "Traffic source",
  products: "Most viewed products",
  categories: "Popular categories",
  empty: "No views in this range.",
  retention: "This plan includes views from",
  day: "Day",
  views: "Views",
  previous: "Previous",
  next: "Next",
  devices: { mobile: "Mobile", tablet: "Tablet", desktop: "Desktop", unknown: "Unknown" },
  sources: { direct: "Direct", search: "Search", social: "Social", other: "Other sites" },
  hostname: "Hostname",
  connectTitle: "Connect your domain",
  connectDescription: "Enter a hostname you own. Menor will check the required DNS records before it can be verified.",
  hostnameHint: "Use a hostname such as menu.example.com. A full web address is not accepted.",
  adding: "Adding",
  checking: "Checking",
  learnMore: "Learn more about custom domains",
  statusTitle: "Domain status",
  noDomainTitle: "No domain connected",
  notConfigured: "Not configured",
  viewPlans: "View plans",
  premiumTitle: "Custom domains are a premium feature",
  dnsTitle: "DNS configuration",
  dnsIntro: "Open your DNS provider, add the record shown here, and allow time for DNS to propagate.",
  dnsEmpty: "Add a domain to see the TXT record Menor can verify. Menor does not have a routing target to display.",
  dnsWait: "Add the TXT record, then choose Check DNS. A saved hostname is not verified yet.",
  recordType: "Type",
  recordHost: "Name / Host",
  recordValue: "Value",
  copyValue: "Copy",
  copied: "Copied",
  visit: "Visit domain",
  verifiedAt: "Verified",
  lastChecked: "Last check",
  stepsTitle: "Setup",
  steps: {
    add: "Add domain",
    addHint: "Enter your hostname",
    dns: "Configure DNS",
    dnsHint: "Add the TXT record",
    verify: "Verify connection",
    verifyHint: "Menor checks the TXT record",
    serve: "Activation",
    serveHint: "Requires hosting setup",
  },
  stepNeedsHost: "Needs hosting setup",
  sslHonest: "Menor does not confirm that a certificate has been issued. The host does that after it accepts the hostname.",
  helpTitle: "Need help connecting your domain?",
  helpItems: [
    "Enter the hostname only, such as menu.example.com.",
    "The TXT name and value must match the record shown here.",
    "DNS changes can take time to propagate.",
    "Attach the hostname in your hosting provider as well. Menor cannot do that from this page.",
    "A certificate is issued by the host. This page does not mark SSL as ready.",
  ],
  domainId: "Domain id",
  submit: "Add domain",
  check: "Verify DNS",
  remove: "Remove domain",
  confirmRemove: "I want to remove this domain",
  status: "Status",
  statuses: {
    pending: "Pending verification",
    verified: "Verified",
    active: "Active",
    disabled: "Disabled",
  },
  locked: "Custom domains are not included",
  lockedDescription: "An active paid plan that includes custom domains is required before a hostname can be submitted.",
  none: "No domain is submitted.",
  routingTitle: "DNS routing",
  routingBody:
    "Point the hostname at this deployment with the records your host shows. On Vercel, add the domain under Project Settings → Domains and copy the records from that screen. Menor does not create those records.",
  certificateTitle: "Certificate",
  certificateBody:
    "The hosting provider issues the certificate after it accepts the hostname. Menor does not request or store a certificate.",
  activationTitle: "Activation",
  activationBody:
    "Verified means the TXT record matched. It does not mean the menu is served on that hostname. This deployment has no hosting API token, so the dashboard cannot attach the domain or mark it active. After the host accepts the domain and the certificate is issued, run select public.activate_custom_domain('<domain id>'); in the database SQL editor.",
  verifiedNote: "Ownership is confirmed. The menu is not served on this hostname yet.",
  activeNote: "Menor will route this hostname to the published menu when the host sends traffic here.",
  notices: {
    submitted: "The domain is pending. Add the TXT record, then check DNS.",
    verified: "The TXT record matched. The domain is verified and is not active.",
    missing: "The TXT record was not found yet.",
    mismatch: "The TXT record does not match this domain.",
    dns_error: "The DNS lookup did not complete. Try again in a minute.",
    invalid: "Enter a domain name such as menu.example.com.",
    taken: "That hostname is already assigned.",
    exists: "Remove the current domain before submitting another.",
    locked: "The current plan does not include custom domains.",
    removed: "The domain was removed.",
    rate_limited: "Wait a moment before checking DNS again.",
    unconfigured: "Domain checks are not configured in this environment yet.",
    forbidden: "You do not have access to this domain.",
    failed: "The domain could not be saved.",
    confirm: "Confirm the removal before continuing.",
  },
};

export const insightsCopyAr: InsightsCopy = {
  analytics: "التحليلات",
  analyticsDescription: "تابع كيف يشاهد الناس قائمتك واكتشف الأصناف الأكثر شعبية.",
  privacy: "لا تُخزَّن عناوين الزوار ولا تُعرض.",
  rangeInvalid: "يجب أن يكون تاريخ البداية في يوم النهاية أو قبله، وضمن نافذة التحليلات لهذه الخطة.",
  vsPrevious: "مقارنة بالأيام الـ {count} السابقة",
  days7: "7 أيام",
  days30: "30 يومًا",
  days90: "90 يومًا",
  dailyTitle: "الإحصاءات اليومية",
  exportCsv: "تصدير",
  productsEmptyTitle: "لا توجد مشاهدات للمنتجات بعد",
  productsEmptyBody: "ستظهر المنتجات هنا عندما يشاهدها الزوار من قائمتك.",
  categoriesEmptyTitle: "لا توجد مشاهدات للتصنيفات بعد",
  categoriesEmptyBody: "ستظهر التصنيفات هنا عندما يشاهد الزوار منتجات ضمنها.",
  breakdownEmpty: "لا توجد مشاهدات للقائمة في هذه الفترة.",
  deviceNote: "تُحسب من مشاهدات القائمة.",
  sourceNote: "تُحسب من مشاهدات القائمة. الزيارة بلا مُحيل تُعد مباشرة.",
  domain: "نطاق خاص",
  domainDescription: "اربط نطاقك الخاص ليحصل منيو مطعمك على عنوان احترافي.",
  from: "من",
  to: "إلى",
  apply: "تطبيق",
  menuViews: "مشاهدات القائمة",
  productViews: "مشاهدات المنتجات",
  byDay: "المشاهدات حسب اليوم",
  byDevice: "توزيع الأجهزة",
  byReferrer: "مصدر الزيارات",
  products: "المنتجات الأكثر مشاهدة",
  categories: "التصنيفات الشائعة",
  empty: "لا توجد مشاهدات في هذه الفترة.",
  retention: "تشمل هذه الخطة المشاهدات منذ",
  day: "اليوم",
  views: "المشاهدات",
  previous: "السابق",
  next: "التالي",
  devices: { mobile: "جوال", tablet: "جهاز لوحي", desktop: "حاسوب", unknown: "غير معروف" },
  sources: { direct: "مباشر", search: "بحث", social: "تواصل", other: "مواقع أخرى" },
  hostname: "اسم النطاق",
  connectTitle: "اربط نطاقك",
  connectDescription: "أدخل اسم نطاق تملكه. تتحقق مينور من سجلات DNS المطلوبة قبل توثيقه.",
  hostnameHint: "استخدم اسم نطاق مثل menu.example.com. لا يُقبل عنوان موقع كامل.",
  adding: "جار الإضافة",
  checking: "جار التحقق",
  learnMore: "مزيد عن النطاقات الخاصة",
  statusTitle: "حالة النطاق",
  noDomainTitle: "لا يوجد نطاق مرتبط",
  notConfigured: "غير مُعد",
  viewPlans: "عرض الخطط",
  premiumTitle: "النطاقات الخاصة ميزة مدفوعة",
  dnsTitle: "إعداد DNS",
  dnsIntro: "افتح مزود DNS، أضف السجل الظاهر هنا، وانتظر حتى ينتشر التغيير.",
  dnsEmpty: "أضف نطاقًا لرؤية سجل TXT الذي تستطيع مينور التحقق منه. لا يوجد لدى مينور عنوان توجيه لعرضه.",
  dnsWait: "أضف سجل TXT ثم اختر التحقق من DNS. حفظ اسم النطاق لا يعني أنه موثّق.",
  recordType: "النوع",
  recordHost: "الاسم / المضيف",
  recordValue: "القيمة",
  copyValue: "نسخ",
  copied: "تم النسخ",
  visit: "زيارة النطاق",
  verifiedAt: "تم التوثيق",
  lastChecked: "آخر تحقق",
  stepsTitle: "الإعداد",
  steps: {
    add: "إضافة النطاق",
    addHint: "أدخل اسم النطاق",
    dns: "إعداد DNS",
    dnsHint: "أضف سجل TXT",
    verify: "التحقق من الربط",
    verifyHint: "تتحقق مينور من سجل TXT",
    serve: "التفعيل",
    serveHint: "يحتاج إعداد الاستضافة",
  },
  stepNeedsHost: "يحتاج إعداد الاستضافة",
  sslHonest: "مينور لا تؤكد إصدار شهادة. يقوم المستضيف بذلك بعد قبول اسم النطاق.",
  helpTitle: "تحتاج مساعدة لربط النطاق؟",
  helpItems: [
    "أدخل اسم النطاق فقط، مثل menu.example.com.",
    "يجب أن يطابق اسم TXT وقيمته السجل الظاهر هنا.",
    "قد يستغرق انتشار تغييرات DNS بعض الوقت.",
    "أضف اسم النطاق أيضًا لدى مستضيفك. لا تستطيع هذه الصفحة القيام بذلك.",
    "يصدر المستضيف الشهادة. هذه الصفحة لا تعتبر SSL جاهزًا.",
  ],
  domainId: "معرّف النطاق",
  submit: "إضافة نطاق",
  check: "تحقق من DNS",
  remove: "إزالة النطاق",
  confirmRemove: "أريد إزالة هذا النطاق",
  status: "الحالة",
  statuses: {
    pending: "بانتظار التوثيق",
    verified: "موثّق",
    active: "نشط",
    disabled: "متوقف",
  },
  locked: "النطاقات الخاصة غير مشمولة",
  lockedDescription: "يلزم اشتراك مدفوع نشط يشمل النطاقات الخاصة قبل إرسال اسم النطاق.",
  none: "لم يُرسل أي نطاق.",
  routingTitle: "توجيه DNS",
  routingBody:
    "وجّه اسم النطاق إلى هذا النشر باستخدام السجلات التي يعرضها المستضيف. على Vercel، أضف النطاق من إعدادات المشروع ثم انسخ السجلات من تلك الشاشة. مينور لا تنشئ هذه السجلات.",
  certificateTitle: "الشهادة",
  certificateBody: "يصدر المستضيف الشهادة بعد قبول اسم النطاق. مينور لا تطلب شهادة ولا تخزّنها.",
  activationTitle: "التفعيل",
  activationBody:
    "التوثيق يعني أن سجل TXT مطابق. لا يعني أن القائمة تُعرض على هذا النطاق. لا يوجد رمز لاستضافة النطاق في هذه البيئة، لذلك لا تستطيع اللوحة ربط النطاق أو جعله نشطًا. بعد أن يقبل المستضيف النطاق وتصدر الشهادة، نفّذ select public.activate_custom_domain('<domain id>'); في محرر SQL.",
  verifiedNote: "تم تأكيد الملكية. القائمة لا تُعرض على هذا النطاق بعد.",
  activeNote: "ستوجه مينور هذا النطاق إلى القائمة المنشورة عندما يصل الزوار عبر المستضيف.",
  notices: {
    submitted: "النطاق قيد الانتظار. أضف سجل TXT ثم تحقق من DNS.",
    verified: "تطابق سجل TXT. النطاق موثّق وليس نشطًا.",
    missing: "لم يُعثر على سجل TXT بعد.",
    mismatch: "سجل TXT لا يطابق هذا النطاق.",
    dns_error: "لم يكتمل فحص DNS. أعد المحاولة بعد دقيقة.",
    invalid: "أدخل اسم نطاق مثل menu.example.com.",
    taken: "اسم النطاق مستخدم بالفعل.",
    exists: "أزل النطاق الحالي قبل إرسال نطاق آخر.",
    locked: "الخطة الحالية لا تشمل النطاقات الخاصة.",
    removed: "تمت إزالة النطاق.",
    rate_limited: "انتظر قليلًا قبل إعادة فحص DNS.",
    unconfigured: "فحوصات النطاق غير معدة في هذه البيئة بعد.",
    forbidden: "لا تملك صلاحية هذا النطاق.",
    failed: "تعذر حفظ النطاق.",
    confirm: "أكّد الإزالة قبل المتابعة.",
  },
};

export const insightsCopyFr: InsightsCopy = {
  analytics: "Analyses",
  analyticsDescription: "Suivez la façon dont les visiteurs consultent votre menu et découvrez vos articles les plus populaires.",
  privacy: "Les adresses des visiteurs ne sont ni stockées ni affichées.",
  rangeInvalid: "La date de début doit être le jour de fin ou avant, dans la fenêtre d'analyses de cette formule.",
  vsPrevious: "par rapport aux {count} jours précédents",
  days7: "7 jours",
  days30: "30 jours",
  days90: "90 jours",
  dailyTitle: "Statistiques quotidiennes",
  exportCsv: "Exporter",
  productsEmptyTitle: "Aucune consultation de produit pour le moment",
  productsEmptyBody: "Les produits apparaîtront ici lorsque les visiteurs les consulteront depuis votre menu.",
  categoriesEmptyTitle: "Aucune consultation de catégorie pour le moment",
  categoriesEmptyBody: "Les catégories apparaîtront ici lorsque les visiteurs consulteront les produits qu'elles contiennent.",
  breakdownEmpty: "Aucune consultation de menu sur cette période.",
  deviceNote: "Compté à partir des consultations de menu.",
  sourceNote: "Compté à partir des consultations de menu. Une visite sans référent est Direct.",
  domain: "Domaine personnalisé",
  domainDescription: "Connectez votre propre domaine pour donner au menu de votre restaurant une adresse professionnelle.",
  from: "Du",
  to: "Au",
  apply: "Appliquer",
  menuViews: "Consultations du menu",
  productViews: "Consultations de produits",
  byDay: "Consultations par jour",
  byDevice: "Répartition par appareil",
  byReferrer: "Source du trafic",
  products: "Produits les plus consultés",
  categories: "Catégories populaires",
  empty: "Aucune consultation sur cette période.",
  retention: "Cette formule inclut les consultations depuis",
  day: "Jour",
  views: "Consultations",
  previous: "Précédent",
  next: "Suivant",
  devices: { mobile: "Mobile", tablet: "Tablette", desktop: "Ordinateur", unknown: "Inconnu" },
  sources: { direct: "Direct", search: "Recherche", social: "Réseaux sociaux", other: "Autres sites" },
  hostname: "Nom d'hôte",
  connectTitle: "Connecter votre domaine",
  connectDescription: "Saisissez un nom d'hôte que vous possédez. Menor vérifiera les enregistrements DNS requis avant qu'il puisse être validé.",
  hostnameHint: "Utilisez un nom d'hôte tel que menu.example.com. Une adresse web complète n'est pas acceptée.",
  adding: "Ajout en cours",
  checking: "Vérification en cours",
  learnMore: "En savoir plus sur les domaines personnalisés",
  statusTitle: "Statut du domaine",
  noDomainTitle: "Aucun domaine connecté",
  notConfigured: "Non configuré",
  viewPlans: "Voir les formules",
  premiumTitle: "Les domaines personnalisés sont une fonctionnalité premium",
  dnsTitle: "Configuration DNS",
  dnsIntro: "Ouvrez votre fournisseur DNS, ajoutez l'enregistrement affiché ici, et laissez le temps à la propagation DNS.",
  dnsEmpty: "Ajoutez un domaine pour voir l'enregistrement TXT que Menor peut vérifier. Menor n'a pas de cible de routage à afficher.",
  dnsWait: "Ajoutez l'enregistrement TXT, puis choisissez Vérifier le DNS. Un nom d'hôte enregistré n'est pas encore validé.",
  recordType: "Type",
  recordHost: "Nom / Hôte",
  recordValue: "Valeur",
  copyValue: "Copier",
  copied: "Copié",
  visit: "Visiter le domaine",
  verifiedAt: "Validé",
  lastChecked: "Dernière vérification",
  stepsTitle: "Configuration",
  steps: {
    add: "Ajouter le domaine",
    addHint: "Saisissez votre nom d'hôte",
    dns: "Configurer le DNS",
    dnsHint: "Ajoutez l'enregistrement TXT",
    verify: "Vérifier la connexion",
    verifyHint: "Menor vérifie l'enregistrement TXT",
    serve: "Activation",
    serveHint: "Nécessite la configuration de l'hébergement",
  },
  stepNeedsHost: "Nécessite la configuration de l'hébergement",
  sslHonest: "Menor ne confirme pas qu'un certificat a été émis. L'hébergeur le fait après avoir accepté le nom d'hôte.",
  helpTitle: "Besoin d'aide pour connecter votre domaine ?",
  helpItems: [
    "Saisissez uniquement le nom d'hôte, par exemple menu.example.com.",
    "Le nom et la valeur TXT doivent correspondre à l'enregistrement affiché ici.",
    "Les modifications DNS peuvent mettre du temps à se propager.",
    "Ajoutez aussi le nom d'hôte chez votre hébergeur. Menor ne peut pas le faire depuis cette page.",
    "Un certificat est émis par l'hébergeur. Cette page ne marque pas le SSL comme prêt.",
  ],
  domainId: "Identifiant du domaine",
  submit: "Ajouter le domaine",
  check: "Vérifier le DNS",
  remove: "Retirer le domaine",
  confirmRemove: "Je souhaite retirer ce domaine",
  status: "Statut",
  statuses: {
    pending: "En attente de validation",
    verified: "Validé",
    active: "Actif",
    disabled: "Désactivé",
  },
  locked: "Les domaines personnalisés ne sont pas inclus",
  lockedDescription: "Une formule payante active qui inclut les domaines personnalisés est requise avant de pouvoir soumettre un nom d'hôte.",
  none: "Aucun domaine n'est soumis.",
  routingTitle: "Routage DNS",
  routingBody:
    "Pointez le nom d'hôte vers ce déploiement avec les enregistrements affichés par votre hébergeur. Sur Vercel, ajoutez le domaine dans Project Settings → Domains et copiez les enregistrements depuis cet écran. Menor ne crée pas ces enregistrements.",
  certificateTitle: "Certificat",
  certificateBody:
    "L'hébergeur émet le certificat après avoir accepté le nom d'hôte. Menor ne demande ni ne stocke de certificat.",
  activationTitle: "Activation",
  activationBody:
    "Validé signifie que l'enregistrement TXT correspondait. Cela ne signifie pas que le menu est servi sur ce nom d'hôte. Ce déploiement n'a pas de jeton d'API d'hébergement, donc le tableau de bord ne peut pas rattacher le domaine ni le marquer comme actif. Une fois que l'hébergeur a accepté le domaine et que le certificat est émis, exécutez select public.activate_custom_domain('<domain id>'); dans l'éditeur SQL de la base de données.",
  verifiedNote: "La propriété est confirmée. Le menu n'est pas encore servi sur ce nom d'hôte.",
  activeNote: "Menor acheminera ce nom d'hôte vers le menu publié lorsque l'hébergeur enverra le trafic ici.",
  notices: {
    submitted: "Le domaine est en attente. Ajoutez l'enregistrement TXT, puis vérifiez le DNS.",
    verified: "L'enregistrement TXT correspondait. Le domaine est validé et n'est pas actif.",
    missing: "L'enregistrement TXT n'a pas encore été trouvé.",
    mismatch: "L'enregistrement TXT ne correspond pas à ce domaine.",
    dns_error: "La recherche DNS n'a pas abouti. Réessayez dans une minute.",
    invalid: "Saisissez un nom de domaine tel que menu.example.com.",
    taken: "Ce nom d'hôte est déjà attribué.",
    exists: "Retirez le domaine actuel avant d'en soumettre un autre.",
    locked: "La formule actuelle n'inclut pas les domaines personnalisés.",
    removed: "Le domaine a été retiré.",
    rate_limited: "Attendez un instant avant de vérifier à nouveau le DNS.",
    unconfigured: "Les vérifications de domaine ne sont pas encore configurées dans cet environnement.",
    forbidden: "Vous n'avez pas accès à ce domaine.",
    failed: "Le domaine n'a pas pu être enregistré.",
    confirm: "Confirmez le retrait avant de continuer.",
  },
};
