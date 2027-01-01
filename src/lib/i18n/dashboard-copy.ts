export type DashboardCopy = {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  roleOwner: string;
  roleManager: string;
  roleEditor: string;
  accountOwner: string;
  search: string;
  searchNeedsBusiness: string;
  searchEmpty: string;
  searchLoading: string;
  searchPages: string;
  searchRecords: string;
  searchMenuHint: string;
  searchNotifications: string;
  noNotifications: string;
  openMenu: string;
  collapseSidebar: string;
  expandSidebar: string;
  theme: string;
  menuButton: string;
  accountMenu: string;
  previewMenu: string;
  copyLink: string;
  copied: string;
  changeCover: string;
  active: string;
  draft: string;
  setupTitle: string;
  checklist: {
    info: string;
    categories: string;
    products: string;
    design: string;
    publish: string;
  };
  views: string;
  viewsUnavailable: string;
  qaCustomize: string;
  qaCustomizeHint: string;
  qaSave: string;
  qaSaving: string;
  qaCancel: string;
  qaReset: string;
  qaEmpty: string;
  qaSelected: string;
  kpiOrdersToday: string;
  kpiRevenueToday: string;
  kpiActiveOrders: string;
  kpiReservationsToday: string;
  kpiRating: string;
  kpiReviewsCount: string;
  kpiCustomers: string;
  kpiEmployees: string;
  kpiActiveCoupons: string;
  kpiNoRatings: string;
  publishedProducts: string;
  categories: string;
  featured: string;
  quickActions: string;
  addProduct: string;
  addCategory: string;
  daysLeft: string;
  daysLeftOne: string;
  daysLeftToday: string;
  upgrade: string;
  planUnavailable: string;
  publishMenu: string;
  publishedNotice: string;
  planNotice: string;
  planUpgradeBody: string;
  planUpgradeStay: string;
  planUpgradeChange: string;
  suspendedTitle: string;
  suspendedBody: string;
  suspendedClose: string;
  suspendedBadge: string;
  welcome: string;
  homeDescription: string;
  colorTitle: string;
  colorHint: string;
  colorMain: string;
  colorCustom: string;
  colorSaved: string;
  colorFailed: string;
  backgroundTitle: string;
  backgroundCustom: string;
  fontSizeTitle: string;
  fontSizeSmall: string;
  fontSizeMedium: string;
  fontSizeLarge: string;
  fontTitle: string;
  appearanceReset: string;
  openPublicMenu: string;
  moreActions: string;
  openDashboard: string;
  statUsers: string;
  statScans: string;
  statProducts: string;
  statUsersHint: string;
  statScansHint: string;
  statCategoriesHint: string;
  statProductsHint: string;
  statUnavailable: string;
  setupHint: string;
  completed: string;
  allSteps: string;
  stepsLeft: string;
  addNewTitle: string;
  addNewDescription: string;
  addNewButton: string;
  planUsageLabel: string;
  planUsage: string;
  addFeatures: {
    locationsTitle: string;
    locationsBody: string;
    setupTitle: string;
    setupBody: string;
    controlTitle: string;
    controlBody: string;
    dashboardTitle: string;
    dashboardBody: string;
  };
  nav: {
    dashboard: string;
    home: string;
    menu: string;
    design: string;
    qr: string;
    orders: string;
    pos: string;
    tables: string;
    reservations: string;
    customers: string;
    ads: string;
    reviews: string;
    coupons: string;
    loyalty: string;
    tax: string;
    hr: string;
    expenses: string;
    profit: string;
    team: string;
    analytics: string;
    domain: string;
    billing: string;
    settings: string;
  };
};

export const dashboardCopyEn: DashboardCopy = {
  title: "Dashboard",
  emptyTitle: "No businesses yet",
  emptyDescription: "You are not a member of a business yet. Published menus remain available without signing in.",
  roleOwner: "Owner",
  roleManager: "Manager",
  roleEditor: "Editor",
  accountOwner: "Account owner",
  search: "Search pages, products, orders…",
  searchNeedsBusiness: "Open a business to search.",
  searchEmpty: "No matches found.",
  searchLoading: "Searching…",
  searchPages: "Pages",
  searchRecords: "Results",
  searchMenuHint: "Search menu for “{query}”",
  searchNotifications: "Notifications",
  noNotifications: "No notifications",
  openMenu: "Menu",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  theme: "Switch color theme",
  menuButton: "Preview menu",
  accountMenu: "Account",
  previewMenu: "Preview menu",
  copyLink: "Copy menu link",
  copied: "Copied",
  changeCover: "Change photo",
  active: "Active",
  draft: "Draft",
  setupTitle: "Menu setup",
  checklist: {
    info: "Business information",
    categories: "Add categories",
    products: "Add products",
    design: "Customize design",
    publish: "Publish menu",
  },
  views: "Menu views",
  viewsUnavailable: "Views are not available",
  qaCustomize: "Customize quick actions",
  qaCustomizeHint: "Choose the features you want one tap away on your dashboard.",
  qaSave: "Save",
  qaSaving: "Saving...",
  qaCancel: "Cancel",
  qaReset: "Reset to default",
  qaEmpty: "No quick actions selected. Press + to add some.",
  qaSelected: "{count} selected",
  kpiOrdersToday: "Orders today",
  kpiRevenueToday: "Sales today",
  kpiActiveOrders: "Active orders",
  kpiReservationsToday: "Reservations today",
  kpiRating: "Average rating",
  kpiReviewsCount: "{count} reviews",
  kpiCustomers: "Customers",
  kpiEmployees: "Active staff",
  kpiActiveCoupons: "Active coupons",
  kpiNoRatings: "No ratings yet",
  publishedProducts: "Published products",
  categories: "Categories",
  featured: "Featured products",
  quickActions: "Quick actions",
  addProduct: "Add product",
  addCategory: "Add category",
  daysLeft: "{count} days left",
  daysLeftOne: "1 day left",
  daysLeftToday: "Expires today",
  upgrade: "Upgrade plan",
  planUnavailable: "Plan details are not available for this account.",
  publishMenu: "Publish menu",
  publishedNotice: "Your menu is now public.",
  planNotice: "This feature is not included in the current plan.",
  planUpgradeBody: "You can see where it lives. Using it needs a plan that includes it.",
  planUpgradeStay: "Keep browsing",
  planUpgradeChange: "Change plan",
  suspendedTitle: "This business is suspended",
  suspendedBody: "You cannot open this business while it is suspended.",
  suspendedClose: "Close",
  suspendedBadge: "Suspended",
  welcome: "Welcome back, {name}!",
  homeDescription: "Manage your businesses and digital menus from one place.",
  colorTitle: "Appearance",
  colorHint: "Changes save as soon as you pick them. They apply to your account dashboard and business dashboards.",
  colorMain: "Main color",
  colorCustom: "Custom color",
  colorSaved: "Appearance saved.",
  colorFailed: "The appearance could not be saved.",
  backgroundTitle: "Background",
  backgroundCustom: "Custom background",
  fontSizeTitle: "Font size",
  fontSizeSmall: "Small",
  fontSizeMedium: "Medium",
  fontSizeLarge: "Large",
  fontTitle: "Font",
  appearanceReset: "Set default",
  openPublicMenu: "Open menu",
  moreActions: "More actions",
  openDashboard: "Open dashboard",
  statUsers: "Users",
  statScans: "Menu scans",
  statProducts: "Products",
  statUsersHint: "People who can manage this business.",
  statScansHint: "Times the public menu was opened, including from a QR code.",
  statCategoriesHint: "Categories saved for this business.",
  statProductsHint: "Products saved for this business.",
  statUnavailable: "Unavailable",
  setupHint: "Complete these steps to finish setting up your business and get the most out of Menor.",
  completed: "Completed",
  allSteps: "All steps are finished!",
  stepsLeft: "{count} steps left",
  addNewTitle: "Add a new business",
  addNewDescription: "Create another restaurant or location and manage it from the same account.",
  addNewButton: "Add new business",
  planUsageLabel: "Businesses",
  planUsage: "{used} of {limit}",
  addFeatures: {
    locationsTitle: "Multiple locations",
    locationsBody: "Manage all your locations in one account.",
    setupTitle: "Same easy setup",
    setupBody: "Create and customize your menu in minutes.",
    controlTitle: "Full control",
    controlBody: "Update menus, prices, and photos anytime.",
    dashboardTitle: "One dashboard",
    dashboardBody: "Switch between your businesses easily.",
  },
  nav: {
    dashboard: "Dashboard",
    home: "Home",
    menu: "Menu",
    design: "Design and appearance",
    qr: "QR code",
    orders: "Orders",
    pos: "POS",
    tables: "Tables",
    reservations: "Reservations",
    customers: "Customers",
    ads: "Ads",
    reviews: "Ratings",
    coupons: "Coupons",
    loyalty: "Loyalty points",
    tax: "Tax & VAT",
    hr: "Human resources",
    expenses: "Invoices and expenses",
    profit: "Profit report",
    team: "Team roles",
    analytics: "Analytics",
    domain: "Custom domain",
    billing: "Subscription and billing",
    settings: "Settings",
  },
};

export const dashboardCopyAr: DashboardCopy = {
  title: "لوحة التحكم",
  emptyTitle: "لا توجد أعمال بعد",
  emptyDescription: "لست عضوًا في أي عمل بعد. تبقى القوائم المنشورة متاحة بدون تسجيل الدخول.",
  roleOwner: "مالك",
  roleManager: "مدير",
  roleEditor: "محرر",
  accountOwner: "مالك الحساب",
  search: "ابحث في الصفحات والمنتجات والطلبات…",
  searchNeedsBusiness: "افتح عملاً للبحث.",
  searchEmpty: "لا توجد نتائج.",
  searchLoading: "جاري البحث…",
  searchPages: "الصفحات",
  searchRecords: "النتائج",
  searchMenuHint: "البحث في القائمة عن «{query}»",
  searchNotifications: "الإشعارات",
  noNotifications: "لا توجد إشعارات",
  openMenu: "القائمة",
  collapseSidebar: "طي الشريط الجانبي",
  expandSidebar: "توسيع الشريط الجانبي",
  theme: "تبديل المظهر",
  menuButton: "معاينة المنيو",
  accountMenu: "الحساب",
  previewMenu: "معاينة المنيو",
  copyLink: "نسخ رابط المنيو",
  copied: "تم النسخ",
  changeCover: "تغيير الصورة",
  active: "نشط",
  draft: "مسودة",
  setupTitle: "إكمال إعداد المنيو",
  checklist: {
    info: "معلومات المطعم",
    categories: "إضافة الأقسام",
    products: "إضافة المنتجات",
    design: "تخصيص التصميم",
    publish: "مشاركة المنيو",
  },
  views: "مشاهدات المنيو",
  viewsUnavailable: "المشاهدات غير متاحة",
  qaCustomize: "تخصيص الإجراءات السريعة",
  qaCustomizeHint: "اختر الميزات التي تريدها بضغطة واحدة في الداشبورد.",
  qaSave: "حفظ",
  qaSaving: "جارٍ الحفظ...",
  qaCancel: "إلغاء",
  qaReset: "استعادة الافتراضي",
  qaEmpty: "لا توجد إجراءات سريعة. اضغط + لإضافة ميزات.",
  qaSelected: "{count} محدد",
  kpiOrdersToday: "طلبات اليوم",
  kpiRevenueToday: "مبيعات اليوم",
  kpiActiveOrders: "طلبات نشطة",
  kpiReservationsToday: "حجوزات اليوم",
  kpiRating: "متوسط التقييم",
  kpiReviewsCount: "{count} تقييم",
  kpiCustomers: "العملاء",
  kpiEmployees: "الموظفون النشطون",
  kpiActiveCoupons: "كوبونات فعّالة",
  kpiNoRatings: "لا توجد تقييمات بعد",
  publishedProducts: "منتج منشور",
  categories: "الأقسام",
  featured: "المنتجات المميزة",
  quickActions: "إجراءات سريعة",
  addProduct: "إضافة منتج",
  addCategory: "إضافة قسم",
  daysLeft: "{count} أيام متبقية",
  daysLeftOne: "يوم واحد متبقي",
  daysLeftToday: "ينتهي اليوم",
  upgrade: "ترقية الخطة",
  planUnavailable: "تفاصيل الخطة غير متاحة لهذا الحساب.",
  publishMenu: "نشر المنيو",
  publishedNotice: "أصبح المنيو ظاهرًا للزوار.",
  planNotice: "هذه الميزة غير مشمولة في الخطة الحالية.",
  planUpgradeBody: "يمكنك معرفة مكانها. استخدامها يحتاج خطة تشملها.",
  planUpgradeStay: "متابعة التصفح",
  planUpgradeChange: "تغيير الخطة",
  suspendedTitle: "هذا العمل موقوف",
  suspendedBody: "لا يمكن الدخول إلى هذا العمل وهو موقوف.",
  suspendedClose: "إغلاق",
  suspendedBadge: "موقوف",
  welcome: "مرحبًا بعودتك، {name}!",
  homeDescription: "أدر أعمالك وقوائمك الرقمية من مكان واحد.",
  colorTitle: "المظهر",
  colorHint: "يُحفظ التغيير فور الاختيار. يُطبَّق على لوحة حسابك ولوحات الأعمال.",
  colorMain: "اللون الرئيسي",
  colorCustom: "لون مخصص",
  colorSaved: "تم حفظ المظهر.",
  colorFailed: "تعذر حفظ المظهر.",
  backgroundTitle: "الخلفية",
  backgroundCustom: "خلفية مخصصة",
  fontSizeTitle: "حجم الخط",
  fontSizeSmall: "صغير",
  fontSizeMedium: "متوسط",
  fontSizeLarge: "كبير",
  fontTitle: "الخط",
  appearanceReset: "Set default",
  openPublicMenu: "فتح القائمة",
  moreActions: "المزيد",
  openDashboard: "فتح لوحة العمل",
  statUsers: "المستخدمون",
  statScans: "مسح القائمة",
  statProducts: "المنتجات",
  statUsersHint: "الأشخاص الذين يمكنهم إدارة هذا العمل.",
  statScansHint: "عدد مرات فتح القائمة العامة، بما في ذلك عبر رمز QR.",
  statCategoriesHint: "الأقسام المحفوظة لهذا العمل.",
  statProductsHint: "المنتجات المحفوظة لهذا العمل.",
  statUnavailable: "غير متاح",
  setupHint: "أكمل هذه الخطوات لإنهاء إعداد عملك والاستفادة من مينور.",
  completed: "مكتمل",
  allSteps: "اكتملت كل الخطوات!",
  stepsLeft: "تبقّى {count} خطوات",
  addNewTitle: "إضافة عمل جديد",
  addNewDescription: "أنشئ مطعمًا أو فرعًا آخر وأدره من الحساب نفسه.",
  addNewButton: "إضافة عمل جديد",
  planUsageLabel: "الأعمال",
  planUsage: "{used} من {limit}",
  addFeatures: {
    locationsTitle: "عدة فروع",
    locationsBody: "أدر كل فروعك من حساب واحد.",
    setupTitle: "إعداد سهل",
    setupBody: "أنشئ قائمتك وخصصها خلال دقائق.",
    controlTitle: "تحكم كامل",
    controlBody: "حدّث القوائم والأسعار والصور في أي وقت.",
    dashboardTitle: "لوحة واحدة",
    dashboardBody: "انتقل بين أعمالك بسهولة.",
  },
  nav: {
    dashboard: "لوحة التحكم",
    home: "الرئيسية",
    menu: "المنيو",
    design: "التصميم والمظهر",
    qr: "رمز QR",
    orders: "الطلبات",
    pos: "نقطة البيع",
    tables: "الطاولات",
    reservations: "الحجوزات",
    customers: "العملاء",
    ads: "الإعلانات",
    reviews: "التقييمات",
    coupons: "الكوبونات",
    loyalty: "نقاط الولاء",
    tax: "الضريبة و VAT",
    hr: "الموارد البشرية",
    expenses: "الفواتير والمصاريف",
    profit: "تقرير الأرباح",
    team: "أدوار الفريق",
    analytics: "الإحصائيات",
    domain: "النطاق الخاص",
    billing: "الاشتراك والفوترة",
    settings: "الإعدادات",
  },
};

export const dashboardCopyFr: DashboardCopy = {
  title: "Tableau de bord",
  emptyTitle: "Aucun établissement pour le moment",
  emptyDescription: "Vous n'êtes encore membre d'aucun établissement. Les menus publiés restent accessibles sans connexion.",
  roleOwner: "Propriétaire",
  roleManager: "Gérant",
  roleEditor: "Éditeur",
  accountOwner: "Propriétaire du compte",
  search: "Rechercher des pages, des produits, des commandes…",
  searchNeedsBusiness: "Ouvrez un établissement pour rechercher.",
  searchEmpty: "Aucun résultat.",
  searchLoading: "Recherche…",
  searchPages: "Pages",
  searchRecords: "Résultats",
  searchMenuHint: "Rechercher dans le menu « {query} »",
  searchNotifications: "Notifications",
  noNotifications: "Aucune notification",
  openMenu: "Menu",
  collapseSidebar: "Réduire la barre latérale",
  expandSidebar: "Développer la barre latérale",
  theme: "Changer le thème de couleurs",
  menuButton: "Aperçu du menu",
  accountMenu: "Compte",
  previewMenu: "Aperçu du menu",
  copyLink: "Copier le lien du menu",
  copied: "Copié",
  changeCover: "Changer la photo",
  active: "Actif",
  draft: "Brouillon",
  setupTitle: "Configuration du menu",
  checklist: {
    info: "Informations de l'établissement",
    categories: "Ajouter des catégories",
    products: "Ajouter des produits",
    design: "Personnaliser le design",
    publish: "Publier le menu",
  },
  views: "Vues du menu",
  viewsUnavailable: "Les vues ne sont pas disponibles",
  qaCustomize: "Personnaliser les actions rapides",
  qaCustomizeHint: "Choisissez les fonctions accessibles en un geste depuis votre tableau de bord.",
  qaSave: "Enregistrer",
  qaSaving: "Enregistrement...",
  qaCancel: "Annuler",
  qaReset: "Rétablir les valeurs par défaut",
  qaEmpty: "Aucune action rapide sélectionnée. Appuyez sur + pour en ajouter.",
  qaSelected: "{count} sélectionnées",
  kpiOrdersToday: "Commandes du jour",
  kpiRevenueToday: "Ventes du jour",
  kpiActiveOrders: "Commandes en cours",
  kpiReservationsToday: "Réservations du jour",
  kpiRating: "Note moyenne",
  kpiReviewsCount: "{count} avis",
  kpiCustomers: "Clients",
  kpiEmployees: "Personnel actif",
  kpiActiveCoupons: "Coupons actifs",
  kpiNoRatings: "Aucune note pour le moment",
  publishedProducts: "Produits publiés",
  categories: "Catégories",
  featured: "Produits mis en avant",
  quickActions: "Actions rapides",
  addProduct: "Ajouter un produit",
  addCategory: "Ajouter une catégorie",
  daysLeft: "{count} jours restants",
  daysLeftOne: "1 jour restant",
  daysLeftToday: "Expire aujourd'hui",
  upgrade: "Changer de forfait",
  planUnavailable: "Les détails du forfait ne sont pas disponibles pour ce compte.",
  publishMenu: "Publier le menu",
  publishedNotice: "Votre menu est maintenant public.",
  planNotice: "Cette fonction n'est pas incluse dans le forfait actuel.",
  planUpgradeBody: "Vous pouvez voir où elle se trouve. Pour l'utiliser, il faut un forfait qui l'inclut.",
  planUpgradeStay: "Continuer à parcourir",
  planUpgradeChange: "Changer de forfait",
  suspendedTitle: "Cet établissement est suspendu",
  suspendedBody: "Vous ne pouvez pas ouvrir cet établissement tant qu'il est suspendu.",
  suspendedClose: "Fermer",
  suspendedBadge: "Suspendu",
  welcome: "Bon retour, {name} !",
  homeDescription: "Gérez vos établissements et vos menus numériques depuis un seul endroit.",
  colorTitle: "Apparence",
  colorHint: "Les changements sont enregistrés dès que vous les choisissez. Ils s'appliquent au tableau de bord de votre compte et à ceux de vos établissements.",
  colorMain: "Couleur principale",
  colorCustom: "Couleur personnalisée",
  colorSaved: "Apparence enregistrée.",
  colorFailed: "L'apparence n'a pas pu être enregistrée.",
  backgroundTitle: "Arrière-plan",
  backgroundCustom: "Arrière-plan personnalisé",
  fontSizeTitle: "Taille de police",
  fontSizeSmall: "Petite",
  fontSizeMedium: "Moyenne",
  fontSizeLarge: "Grande",
  fontTitle: "Police",
  appearanceReset: "Rétablir les valeurs par défaut",
  openPublicMenu: "Ouvrir le menu",
  moreActions: "Plus d'actions",
  openDashboard: "Ouvrir le tableau de bord",
  statUsers: "Utilisateurs",
  statScans: "Scans du menu",
  statProducts: "Produits",
  statUsersHint: "Personnes qui peuvent gérer cet établissement.",
  statScansHint: "Nombre d'ouvertures du menu public, y compris via un code QR.",
  statCategoriesHint: "Catégories enregistrées pour cet établissement.",
  statProductsHint: "Produits enregistrés pour cet établissement.",
  statUnavailable: "Indisponible",
  setupHint: "Terminez ces étapes pour configurer votre établissement et tirer le meilleur parti de Menor.",
  completed: "Terminé",
  allSteps: "Toutes les étapes sont terminées !",
  stepsLeft: "{count} étapes restantes",
  addNewTitle: "Ajouter un établissement",
  addNewDescription: "Créez un autre restaurant ou un autre lieu et gérez-le depuis le même compte.",
  addNewButton: "Ajouter un établissement",
  planUsageLabel: "Établissements",
  planUsage: "{used} sur {limit}",
  addFeatures: {
    locationsTitle: "Plusieurs lieux",
    locationsBody: "Gérez tous vos lieux depuis un seul compte.",
    setupTitle: "La même configuration simple",
    setupBody: "Créez et personnalisez votre menu en quelques minutes.",
    controlTitle: "Contrôle total",
    controlBody: "Mettez à jour les menus, les prix et les photos à tout moment.",
    dashboardTitle: "Un seul tableau de bord",
    dashboardBody: "Passez facilement d'un établissement à l'autre.",
  },
  nav: {
    dashboard: "Tableau de bord",
    home: "Accueil",
    menu: "Menu",
    design: "Design et apparence",
    qr: "Code QR",
    orders: "Commandes",
    pos: "Caisse",
    tables: "Tables",
    reservations: "Réservations",
    customers: "Clients",
    ads: "Publicités",
    reviews: "Notes",
    coupons: "Coupons",
    loyalty: "Points de fidélité",
    tax: "Taxe et TVA",
    hr: "Ressources humaines",
    expenses: "Factures et dépenses",
    profit: "Rapport de bénéfices",
    team: "Rôles de l'équipe",
    analytics: "Analyses",
    domain: "Nom de domaine personnalisé",
    billing: "Abonnement et facturation",
    settings: "Paramètres",
  },
};
