import type { BusinessMessageCode, BusinessType, SocialNetwork, WeekDay } from "@/lib/businesses/schema";
import type { SetupStepId } from "@/lib/businesses/progress";

export type BusinessCopy = {
  createTitle: string;
  createDescription: string;
  settingsTitle: string;
  settingsDescription: string;
  deleteTitle: string;
  deleteDescription: string;
  dangerZone: string;
  deleteWarningTitle: string;
  deleteWarningBody: string;
  publicUrlLabel: string;
  confirmPrompt: string;
  confirmPlaceholder: string;
  confirmExact: string;
  acknowledgeLabel: string;
  acknowledgeHint: string;
  cancelReturn: string;
  breadcrumbLabel: string;
  readOnly: string;
  selectorLabel: string;
  settingsLink: string;
  deleteLink: string;
  setupTitle: string;
  onboardingTitle: string;
  onboardingDescription: string;
  onboarding: [string, string, string];
  emptyDescription: string;
  fields: {
    name: string;
    nameAr: string;
    nameFr: string;
    slug: string;
    type: string;
    description: string;
    descriptionAr: string;
    descriptionFr: string;
    phone: string;
    whatsapp: string;
    whatsappHint: string;
    address: string;
    mapUrl: string;
    language: string;
    menuLanguages: string;
    menuLanguagesHint: string;
    timeZone: string;
    logo: string;
    cover: string;
    confirmSlug: string;
    confirmHint: string;
  };
  types: Record<BusinessType, string>;
  days: Record<WeekDay, string>;
  closed: string;
  opens: string;
  closes: string;
  open24: string;
  hoursTitle: string;
  hoursHint: string;
  copyHours: string;
  open: string;
  infoTitle: string;
  infoHint: string;
  socialTitle: string;
  socialHint: string;
  mediaTitle: string;
  mediaHint: string;
  changeLogo: string;
  changeCover: string;
  localizationTitle: string;
  localizationHint: string;
  advancedTitle: string;
  advancedHint: string;
  currencyTitle: string;
  currencyHint: string;
  colorTitle: string;
  colorHint: string;
  colorCustom: string;
  soundTitle: string;
  soundHint: string;
  soundNotifications: string;
  soundNotificationsHint: string;
  soundVolume: string;
  soundVolumeHint: string;
  copied: string;
  copyUrl: string;
  slugRule: string;
  tabs: {
    info: string;
    hours: string;
    social: string;
    media: string;
    localization: string;
    currency: string;
    color: string;
    sound: string;
    advanced: string;
  };
  social: Record<SocialNetwork, string>;
  languages: { en: string; ar: string; fr: string };
  submitCreate: string;
  submitSave: string;
  submitDelete: string;
  pending: string;
  cancel: string;
  removeImage: string;
  imageHint: string;
  steps: Record<SetupStepId, string>;
  messages: Record<BusinessMessageCode, string>;
};

export const businessCopyEn: BusinessCopy = {
  createTitle: "Create a business",
  createDescription: "Add the business details, hours, photos, and contact links.",
  settingsTitle: "Settings",
  settingsDescription: "Manage your business information, opening hours, social links, and more.",
  deleteTitle: "Delete business",
  deleteDescription: "This action will permanently remove the business and all of its data from your account.",
  dangerZone: "Danger zone",
  deleteWarningTitle: "Permanently delete this business?",
  deleteWarningBody:
    "This will remove the business, its menu, categories, products, settings, and membership, and delete the uploaded logo and cover. This action cannot be undone.",
  publicUrlLabel: "Public URL",
  confirmPrompt: "To confirm, type {slug} below",
  confirmPlaceholder: "Enter business slug",
  confirmExact: "The value must match {slug} exactly.",
  acknowledgeLabel: "I understand this action is permanent",
  acknowledgeHint: "Once deleted, all data, files, and settings for this business will be permanently removed.",
  cancelReturn: "Cancel and return to settings",
  breadcrumbLabel: "Breadcrumb",
  readOnly: "You can view this business. Owners and managers can edit it.",
  selectorLabel: "Business",
  settingsLink: "Edit details",
  deleteLink: "Delete business",
  setupTitle: "Setup progress",
  onboardingTitle: "Set up your first business",
  onboardingDescription: "Create the business profile before you add a menu.",
  onboarding: [
    "Create the business and its public slug.",
    "Add a phone number, address, and opening hours.",
    "Upload a logo and a cover image.",
  ],
  emptyDescription: "No description yet.",
  fields: {
    name: "Business name",
    nameAr: "Business name in Arabic",
    nameFr: "Business name in French",
    slug: "Public slug",
    type: "Business type",
    description: "Description",
    descriptionAr: "Description in Arabic",
    descriptionFr: "Description in French",
    phone: "Phone number",
    whatsapp: "WhatsApp number",
    whatsappHint: "Used to send delivery locations to drivers from the POS.",
    address: "Address",
    mapUrl: "Map link",
    language: "Default language",
    menuLanguages: "Menu languages",
    menuLanguagesHint: "Visitors can switch the public menu to the languages you enable. The default language stays on.",
    timeZone: "Time zone",
    logo: "Logo",
    cover: "Cover image",
    confirmSlug: "Type the public slug",
    confirmHint: "Enter the business slug exactly as shown. This helps prevent accidental deletion.",
  },
  types: {
    restaurant: "Restaurant",
    cafe: "Cafe",
    bakery: "Bakery",
    other: "Other",
  },
  days: {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
  },
  closed: "Closed",
  opens: "Opens",
  closes: "Closes",
  open24: "24/24",
  hoursTitle: "Opening hours",
  hoursHint: "Set your business hours for each day. You can mark days as closed or open 24 hours.",
  copyHours: "Copy hours to all days",
  open: "Open",
  infoTitle: "Business information",
  infoHint: "Basic details about your business. This information appears on your public menu.",
  socialTitle: "Social links",
  socialHint: "Add your social media links to appear on your menu.",
  mediaTitle: "Media",
  mediaHint: "Upload your logo and cover image. These appear on your public menu.",
  changeLogo: "Change logo",
  changeCover: "Change cover",
  localizationTitle: "Localization",
  localizationHint: "Choose the default menu language, the languages visitors can open, and the time zone.",
  advancedTitle: "Advanced",
  advancedHint: "Delete this business. This cannot be undone from the settings form.",
  currencyTitle: "Currency",
  currencyHint: "Prices across your menu, orders and reports use this currency.",
  colorTitle: "Main color",
  colorHint: "This color is used for buttons, the sidebar highlight, and other dashboard accents.",
  colorCustom: "Custom color",
  soundTitle: "Sounds",
  soundHint: "Control alert sounds on this device.",
  soundNotifications: "Notification sounds",
  soundNotificationsHint: "Play a sound when a new order, reservation, or customer alert arrives.",
  soundVolume: "Volume",
  soundVolumeHint: "Applies to notification and cashier sounds on this device.",
  copied: "Copied",
  copyUrl: "Copy link",
  slugRule: "Use lowercase letters, numbers, and hyphens only.",
  tabs: {
    info: "Business info",
    hours: "Opening hours",
    social: "Social links",
    media: "Media",
    localization: "Localization",
    currency: "Currency",
    color: "Main color",
    sound: "Sounds",
    advanced: "Advanced",
  },
  social: {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    x: "X (Twitter)",
    website: "Website",
  },
  languages: { en: "English", ar: "Arabic", fr: "French" },
  submitCreate: "Create business",
  submitSave: "Save changes",
  submitDelete: "Delete business",
  pending: "Please wait",
  cancel: "Cancel",
  removeImage: "Remove current image",
  imageHint: "JPG, PNG, or WebP. Maximum 1.5 MB.",
  steps: {
    description: "Description",
    phone: "Phone",
    address: "Address",
    map: "Map link",
    hours: "Opening hours",
    logo: "Logo",
    cover: "Cover image",
    social: "Social link",
  },
  messages: {
    name_required: "Enter the business name.",
    name_too_long: "Use a name of 120 characters or fewer.",
    slug_invalid: "Use lowercase letters, numbers, and single hyphens.",
    slug_taken: "That public slug is already in use.",
    type_invalid: "Choose a business type.",
    description_too_long: "Use a description of 2,000 characters or fewer.",
    phone_invalid: "Enter a phone number using digits, spaces, or a leading plus.",
    address_too_long: "Use an address of 300 characters or fewer.",
    map_invalid: "Enter an https map link.",
    hours_invalid: "Check the opening hours. An open day needs an opening time before the closing time.",
    social_invalid: "Enter social links as https addresses.",
    language_invalid: "Choose English, Arabic, or French.",
    timezone_invalid: "Choose a time zone from the list.",
    forbidden: "You do not have permission to change this business.",
    not_found: "That business is not available on this account.",
    rate_limited: "Too many updates. Wait a few minutes and try again.",
    unconfigured: "Business storage is not configured in this environment yet.",
    save_failed: "We could not save those details. Try again.",
    saved: "Business details were saved.",
    created: "The business was created. You are its owner.",
    deleted: "The business was deleted.",
    confirm_mismatch: "Type the public slug exactly to confirm deletion.",
    image_type: "Upload a JPG, PNG, or WebP image.",
    image_too_large: "Use an image of 1.5 MB or smaller.",
    image_failed: "The details were saved, but the image could not be stored.",
    plan_limit: "This plan has reached its business limit. Choose a higher plan to add another.",
  },
};

export const businessCopyAr: BusinessCopy = {
  createTitle: "إنشاء عمل",
  createDescription: "أضف بيانات العمل والساعات والصور وروابط التواصل.",
  settingsTitle: "الإعدادات",
  settingsDescription: "أدِر معلومات العمل وساعات العمل وروابط التواصل والمزيد.",
  deleteTitle: "حذف العمل",
  deleteDescription: "سيحذف هذا الإجراء العمل وكل بياناته من حسابك بشكل دائم.",
  dangerZone: "منطقة الخطر",
  deleteWarningTitle: "حذف هذا العمل نهائيًا؟",
  deleteWarningBody:
    "سيُزال العمل وقائمته وأقسامه ومنتجاته وإعداداته وعضويته، ويُحذف الشعار وصورة الغلاف المرفوعان. لا يمكن التراجع عن هذا الإجراء.",
  publicUrlLabel: "الرابط العام",
  confirmPrompt: "للتأكيد، اكتب {slug} أدناه",
  confirmPlaceholder: "أدخل معرّف العمل",
  confirmExact: "يجب أن تطابق القيمة {slug} تمامًا.",
  acknowledgeLabel: "أفهم أن هذا الإجراء دائم",
  acknowledgeHint: "بعد الحذف، ستُزال بيانات هذا العمل وملفاته وإعداداته بشكل دائم.",
  cancelReturn: "إلغاء والعودة إلى الإعدادات",
  breadcrumbLabel: "مسار الصفحة",
  readOnly: "يمكنك عرض هذا العمل. المالكون والمديرون هم من يعدّلونه.",
  selectorLabel: "العمل",
  settingsLink: "تعديل البيانات",
  deleteLink: "حذف العمل",
  setupTitle: "تقدم الإعداد",
  onboardingTitle: "أعد عملك الأول",
  onboardingDescription: "أنشئ ملف العمل قبل إضافة قائمة.",
  onboarding: [
    "أنشئ العمل ومعرّفه العام.",
    "أضف رقم الهاتف والعنوان وساعات العمل.",
    "ارفع الشعار وصورة الغلاف.",
  ],
  emptyDescription: "لا يوجد وصف بعد.",
  fields: {
    name: "اسم العمل",
    nameAr: "اسم المطعم بالعربية",
    nameFr: "اسم المطعم بالفرنسية",
    slug: "المعرّف العام",
    type: "نوع العمل",
    description: "الوصف",
    descriptionAr: "الوصف بالعربية",
    descriptionFr: "الوصف بالفرنسية",
    phone: "رقم الهاتف",
    whatsapp: "رقم واتساب",
    whatsappHint: "يُستخدم لإرسال مواقع التوصيل إلى المندوبين من نقطة البيع.",
    address: "العنوان",
    mapUrl: "رابط الخريطة",
    language: "اللغة الافتراضية",
    menuLanguages: "لغات القائمة",
    menuLanguagesHint: "يمكن للزوار تبديل القائمة العامة إلى اللغات التي تفعّلها. تبقى اللغة الافتراضية مفعّلة.",
    timeZone: "المنطقة الزمنية",
    logo: "الشعار",
    cover: "صورة الغلاف",
    confirmSlug: "اكتب المعرّف العام",
    confirmHint: "أدخل معرّف العمل كما هو ظاهر تمامًا. يساعد ذلك على منع الحذف غير المقصود.",
  },
  types: {
    restaurant: "مطعم",
    cafe: "مقهى",
    bakery: "مخبز",
    other: "أخرى",
  },
  days: {
    monday: "الاثنين",
    tuesday: "الثلاثاء",
    wednesday: "الأربعاء",
    thursday: "الخميس",
    friday: "الجمعة",
    saturday: "السبت",
    sunday: "الأحد",
  },
  closed: "مغلق",
  opens: "يفتح",
  closes: "يغلق",
  open24: "24/24",
  hoursTitle: "ساعات العمل",
  hoursHint: "حدّد ساعات العمل لكل يوم. يمكنك تعليم الأيام كمغلقة أو مفتوحة 24 ساعة.",
  copyHours: "نسخ الساعات إلى كل الأيام",
  open: "مفتوح",
  infoTitle: "معلومات العمل",
  infoHint: "التفاصيل الأساسية عن عملك. تظهر هذه المعلومات في قائمتك العامة.",
  socialTitle: "روابط التواصل",
  socialHint: "أضف روابط التواصل لتظهر في قائمتك.",
  mediaTitle: "الوسائط",
  mediaHint: "ارفع الشعار وصورة الغلاف. تظهران في قائمتك العامة.",
  changeLogo: "تغيير الشعار",
  changeCover: "تغيير الغلاف",
  localizationTitle: "اللغة والمنطقة",
  localizationHint: "اختر لغة القائمة الافتراضية واللغات التي تظهر للزوار والمنطقة الزمنية.",
  advancedTitle: "متقدم",
  advancedHint: "حذف هذا العمل. لا يمكن التراجع عن ذلك من نموذج الإعدادات.",
  currencyTitle: "العملة",
  currencyHint: "تُستخدم هذه العملة لعرض الأسعار في المنيو والطلبات والتقارير.",
  colorTitle: "اللون الرئيسي",
  colorHint: "يُستخدم هذا اللون للأزرار وتمييز الشريط الجانبي وباقي عناصر لوحة التحكم.",
  colorCustom: "لون مخصص",
  soundTitle: "الأصوات",
  soundHint: "التحكم بأصوات التنبيهات على هذا الجهاز.",
  soundNotifications: "أصوات الإشعارات",
  soundNotificationsHint: "تشغيل صوت عند وصول تنبيه طلب أو حجز أو عميل جديد.",
  soundVolume: "مستوى الصوت",
  soundVolumeHint: "ينطبق على أصوات الإشعارات والكاشير على هذا الجهاز.",
  copied: "تم النسخ",
  copyUrl: "نسخ الرابط",
  slugRule: "استخدم أحرفًا إنجليزية صغيرة وأرقامًا وشرطات فقط.",
  tabs: {
    info: "بيانات العمل",
    hours: "ساعات العمل",
    social: "روابط التواصل",
    media: "الوسائط",
    localization: "اللغة والمنطقة",
    currency: "العملة",
    color: "اللون الرئيسي",
    sound: "الأصوات",
    advanced: "متقدم",
  },
  social: {
    instagram: "إنستغرام",
    facebook: "فيسبوك",
    tiktok: "تيك توك",
    x: "X (تويتر)",
    website: "الموقع",
  },
  languages: { en: "الإنجليزية", ar: "العربية", fr: "الفرنسية" },
  submitCreate: "إنشاء العمل",
  submitSave: "حفظ التغييرات",
  submitDelete: "حذف العمل",
  pending: "يرجى الانتظار",
  cancel: "إلغاء",
  removeImage: "إزالة الصورة الحالية",
  imageHint: "JPG أو PNG أو WebP. الحد الأقصى 1.5 ميغابايت.",
  steps: {
    description: "الوصف",
    phone: "الهاتف",
    address: "العنوان",
    map: "رابط الخريطة",
    hours: "ساعات العمل",
    logo: "الشعار",
    cover: "صورة الغلاف",
    social: "رابط تواصل",
  },
  messages: {
    name_required: "أدخل اسم العمل.",
    name_too_long: "استخدم اسمًا من 120 حرفًا أو أقل.",
    slug_invalid: "استخدم أحرفًا إنجليزية صغيرة وأرقامًا وشرطات مفردة.",
    slug_taken: "هذا المعرّف العام مستخدم بالفعل.",
    type_invalid: "اختر نوع العمل.",
    description_too_long: "استخدم وصفًا من 2000 حرف أو أقل.",
    phone_invalid: "أدخل رقم هاتف من أرقام ومسافات أو علامة زائد في البداية.",
    address_too_long: "استخدم عنوانًا من 300 حرف أو أقل.",
    map_invalid: "أدخل رابط خريطة يبدأ بـ https.",
    hours_invalid: "راجع ساعات العمل. اليوم المفتوح يحتاج وقت فتح قبل وقت الإغلاق.",
    social_invalid: "أدخل روابط التواصل كعناوين https.",
    language_invalid: "اختر الإنجليزية أو العربية أو الفرنسية.",
    timezone_invalid: "اختر منطقة زمنية من القائمة.",
    forbidden: "ليست لديك صلاحية لتعديل هذا العمل.",
    not_found: "هذا العمل غير متاح في هذا الحساب.",
    rate_limited: "تحديثات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.",
    unconfigured: "تخزين الأعمال غير مُعد في هذه البيئة بعد.",
    save_failed: "تعذر حفظ هذه البيانات. حاول مرة أخرى.",
    saved: "تم حفظ بيانات العمل.",
    created: "تم إنشاء العمل. أنت مالكه.",
    deleted: "تم حذف العمل.",
    confirm_mismatch: "اكتب المعرّف العام تمامًا لتأكيد الحذف.",
    image_type: "ارفع صورة JPG أو PNG أو WebP.",
    image_too_large: "استخدم صورة بحجم 1.5 ميغابايت أو أقل.",
    image_failed: "حُفظت البيانات، لكن تعذر تخزين الصورة.",
    plan_limit: "وصلت هذه الخطة إلى حد الأعمال. اختر خطة أعلى لإضافة عمل آخر.",
  },
};

export const businessCopyFr: BusinessCopy = {
  createTitle: "Créer un établissement",
  createDescription: "Ajoutez les informations de l'établissement, les horaires, les photos et les liens de contact.",
  settingsTitle: "Paramètres",
  settingsDescription: "Gérez les informations de votre établissement, les horaires d'ouverture, les liens sociaux et plus encore.",
  deleteTitle: "Supprimer l'établissement",
  deleteDescription: "Cette action retirera définitivement l'établissement et toutes ses données de votre compte.",
  dangerZone: "Zone de danger",
  deleteWarningTitle: "Supprimer définitivement cet établissement ?",
  deleteWarningBody:
    "Cela retirera l'établissement, son menu, ses catégories, ses produits, ses paramètres et ses membres, et supprimera le logo et la couverture téléversés. Cette action est irréversible.",
  publicUrlLabel: "URL publique",
  confirmPrompt: "Pour confirmer, saisissez {slug} ci-dessous",
  confirmPlaceholder: "Saisissez l'identifiant de l'établissement",
  confirmExact: "La valeur doit correspondre exactement à {slug}.",
  acknowledgeLabel: "Je comprends que cette action est définitive",
  acknowledgeHint: "Une fois supprimés, toutes les données, fichiers et paramètres de cet établissement seront retirés définitivement.",
  cancelReturn: "Annuler et revenir aux paramètres",
  breadcrumbLabel: "Fil d'Ariane",
  readOnly: "Vous pouvez consulter cet établissement. Les propriétaires et les gérants peuvent le modifier.",
  selectorLabel: "Établissement",
  settingsLink: "Modifier les informations",
  deleteLink: "Supprimer l'établissement",
  setupTitle: "Progression de la configuration",
  onboardingTitle: "Configurez votre premier établissement",
  onboardingDescription: "Créez le profil de l'établissement avant d'ajouter un menu.",
  onboarding: [
    "Créez l'établissement et son identifiant public.",
    "Ajoutez un numéro de téléphone, une adresse et les horaires d'ouverture.",
    "Téléversez un logo et une image de couverture.",
  ],
  emptyDescription: "Aucune description pour le moment.",
  fields: {
    name: "Nom de l'établissement",
    nameAr: "Nom de l'établissement en arabe",
    nameFr: "Nom de l'établissement en français",
    slug: "Identifiant public",
    type: "Type d'établissement",
    description: "Description",
    descriptionAr: "Description en arabe",
    descriptionFr: "Description en français",
    phone: "Numéro de téléphone",
    whatsapp: "Numéro WhatsApp",
    whatsappHint: "Utilisé pour envoyer les lieux de livraison aux livreurs depuis la caisse.",
    address: "Adresse",
    mapUrl: "Lien de la carte",
    language: "Langue par défaut",
    menuLanguages: "Langues du menu",
    menuLanguagesHint: "Les visiteurs peuvent ouvrir le menu public dans les langues que vous activez. La langue par défaut reste activée.",
    timeZone: "Fuseau horaire",
    logo: "Logo",
    cover: "Image de couverture",
    confirmSlug: "Saisissez l'identifiant public",
    confirmHint: "Saisissez l'identifiant de l'établissement exactement comme affiché. Cela aide à éviter une suppression accidentelle.",
  },
  types: {
    restaurant: "Restaurant",
    cafe: "Café",
    bakery: "Boulangerie",
    other: "Autre",
  },
  days: {
    monday: "Lundi",
    tuesday: "Mardi",
    wednesday: "Mercredi",
    thursday: "Jeudi",
    friday: "Vendredi",
    saturday: "Samedi",
    sunday: "Dimanche",
  },
  closed: "Fermé",
  opens: "Ouvre",
  closes: "Ferme",
  open24: "24/24",
  hoursTitle: "Horaires d'ouverture",
  hoursHint: "Définissez les horaires de votre établissement pour chaque jour. Vous pouvez marquer des jours comme fermés ou ouverts 24 heures.",
  copyHours: "Copier les horaires sur tous les jours",
  open: "Ouvert",
  infoTitle: "Informations de l'établissement",
  infoHint: "Informations de base sur votre établissement. Elles apparaissent sur votre menu public.",
  socialTitle: "Liens sociaux",
  socialHint: "Ajoutez vos liens de réseaux sociaux pour qu'ils apparaissent sur votre menu.",
  mediaTitle: "Médias",
  mediaHint: "Téléversez votre logo et votre image de couverture. Ils apparaissent sur votre menu public.",
  changeLogo: "Changer le logo",
  changeCover: "Changer la couverture",
  localizationTitle: "Langue et région",
  localizationHint: "Choisissez la langue par défaut du menu, les langues proposées aux visiteurs et le fuseau horaire.",
  advancedTitle: "Avancé",
  advancedHint: "Supprimer cet établissement. Cette action ne peut pas être annulée depuis le formulaire des paramètres.",
  currencyTitle: "Devise",
  currencyHint: "Les prix de votre menu, de vos commandes et de vos rapports utilisent cette devise.",
  colorTitle: "Couleur principale",
  colorHint: "Cette couleur est utilisée pour les boutons, la mise en avant de la barre latérale et les autres accents du tableau de bord.",
  colorCustom: "Couleur personnalisée",
  soundTitle: "Sons",
  soundHint: "Contrôlez les sons d'alerte sur cet appareil.",
  soundNotifications: "Sons de notification",
  soundNotificationsHint: "Jouer un son lorsqu'une nouvelle commande, une réservation ou une alerte client arrive.",
  soundVolume: "Volume",
  soundVolumeHint: "S'applique aux sons de notification et de caisse sur cet appareil.",
  copied: "Copié",
  copyUrl: "Copier le lien",
  slugRule: "Utilisez uniquement des lettres minuscules, des chiffres et des tirets.",
  tabs: {
    info: "Infos de l'établissement",
    hours: "Horaires d'ouverture",
    social: "Liens sociaux",
    media: "Médias",
    localization: "Langue et région",
    currency: "Devise",
    color: "Couleur principale",
    sound: "Sons",
    advanced: "Avancé",
  },
  social: {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    x: "X (Twitter)",
    website: "Site web",
  },
  languages: { en: "Anglais", ar: "Arabe", fr: "Français" },
  submitCreate: "Créer l'établissement",
  submitSave: "Enregistrer les modifications",
  submitDelete: "Supprimer l'établissement",
  pending: "Veuillez patienter",
  cancel: "Annuler",
  removeImage: "Retirer l'image actuelle",
  imageHint: "JPG, PNG ou WebP. 1,5 Mo maximum.",
  steps: {
    description: "Description",
    phone: "Téléphone",
    address: "Adresse",
    map: "Lien de la carte",
    hours: "Horaires d'ouverture",
    logo: "Logo",
    cover: "Image de couverture",
    social: "Lien social",
  },
  messages: {
    name_required: "Saisissez le nom de l'établissement.",
    name_too_long: "Utilisez un nom de 120 caractères ou moins.",
    slug_invalid: "Utilisez des lettres minuscules, des chiffres et des tirets simples.",
    slug_taken: "Cet identifiant public est déjà utilisé.",
    type_invalid: "Choisissez un type d'établissement.",
    description_too_long: "Utilisez une description de 2 000 caractères ou moins.",
    phone_invalid: "Saisissez un numéro de téléphone avec des chiffres, des espaces ou un plus au début.",
    address_too_long: "Utilisez une adresse de 300 caractères ou moins.",
    map_invalid: "Saisissez un lien de carte en https.",
    hours_invalid: "Vérifiez les horaires d'ouverture. Un jour ouvert a besoin d'une heure d'ouverture avant l'heure de fermeture.",
    social_invalid: "Saisissez les liens sociaux sous forme d'adresses https.",
    language_invalid: "Choisissez l'anglais, l'arabe ou le français.",
    timezone_invalid: "Choisissez un fuseau horaire dans la liste.",
    forbidden: "Vous n'avez pas l'autorisation de modifier cet établissement.",
    not_found: "Cet établissement n'est pas disponible sur ce compte.",
    rate_limited: "Trop de mises à jour. Attendez quelques minutes, puis réessayez.",
    unconfigured: "Le stockage des établissements n'est pas encore configuré dans cet environnement.",
    save_failed: "Nous n'avons pas pu enregistrer ces informations. Réessayez.",
    saved: "Les informations de l'établissement ont été enregistrées.",
    created: "L'établissement a été créé. Vous en êtes le propriétaire.",
    deleted: "L'établissement a été supprimé.",
    confirm_mismatch: "Saisissez l'identifiant public exactement pour confirmer la suppression.",
    image_type: "Téléversez une image JPG, PNG ou WebP.",
    image_too_large: "Utilisez une image de 1,5 Mo ou moins.",
    image_failed: "Les informations ont été enregistrées, mais l'image n'a pas pu être stockée.",
    plan_limit: "Ce forfait a atteint sa limite d'établissements. Choisissez un forfait supérieur pour en ajouter un autre.",
  },
};
