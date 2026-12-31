import type { Locale } from "@/lib/i18n/locales";

export type HomepageEditorCopy = {
  title: string;
  description: string;
  viewLive: string;
  save: string;
  saving: string;
  saved: string;
  unsaved: string;
  preview: string;
  edit: string;
  desktop: string;
  mobile: string;
  english: string;
  arabic: string;
  french: string;
  enabled: string;
  add: string;
  remove: string;
  cancel: string;
  confirmRemove: string;
  moveUp: string;
  moveDown: string;
  empty: string;
  invalidStored: string;
  heroImage: string;
  changeImage: string;
  removeImage: string;
  imageHint: string;
  alt: string;
  sections: Record<"website" | "hero" | "features" | "platform" | "how" | "examples" | "pricing" | "testimonials" | "faq" | "cta" | "footer" | "seo", string>;
  fields: Record<string, string>;
  messages: Record<"forbidden" | "invalid" | "failed" | "unconfigured" | "image_type" | "image_too_large", string>;
  testimonialsEmpty: string;
  priceNote: string;
  socials: string;
  websiteInfo: string;
  websiteInfoHint: string;
  logoTitle: string;
  logoHint: string;
  changeLogo: string;
  iconTitle: string;
  iconHint: string;
  changeIcon: string;
  colorTitle: string;
  colorHint: string;
  colorCustom: string;
  loaderTitle: string;
  loaderHint: string;
  changeLoader: string;
  loaderImageHint: string;
  contactTitle: string;
  contactHint: string;
  socialHint: string;
  networks: Record<"instagram" | "facebook" | "tiktok" | "x" | "linkedin" | "youtube", string>;
  footerLinks: {
    title: string;
    hint: string;
    autoTitle: string;
    autoHint: string;
    addLink: string;
    addSection: string;
    addSectionHint: string;
    addExternal: string;
    addExternalHint: string;
    show: string;
    labelEn: string;
    labelAr: string;
    linkType: string;
    destination: string;
    preview: string;
    actions: string;
    pageSection: string;
    externalUrl: string;
    sectionFound: string;
    sectionMissing: string;
    externalOk: string;
    externalInvalid: string;
    availableTitle: string;
    availableHint: string;
    copyLink: string;
    copied: string;
    contactSection: string;
    descriptionEn: string;
    descriptionAr: string;
    descriptionFr: string;
  };
};

const english: HomepageEditorCopy = {
  title: "Home page editor",
  description: "Manage your public landing page content and appearance.",
  viewLive: "View live site",
  save: "Save changes",
  saving: "Saving…",
  saved: "The homepage was saved.",
  unsaved: "Unsaved changes",
  preview: "Preview",
  edit: "Edit",
  desktop: "Desktop",
  mobile: "Mobile",
  english: "English",
  arabic: "العربية",
  french: "French",
  enabled: "Visible on the site",
  add: "Add",
  remove: "Remove",
  cancel: "Cancel",
  confirmRemove: "Remove this entry?",
  moveUp: "Move up",
  moveDown: "Move down",
  empty: "Nothing is published in this section yet.",
  invalidStored: "The saved homepage could not be read. You are editing the default content, and saving will replace the stored document.",
  heroImage: "Hero image",
  changeImage: "Change image",
  removeImage: "Remove image",
  imageHint: "JPG, PNG, or WebP. Maximum 1.5 MB.",
  alt: "Alt text",
  sections: {
    website: "Website",
    hero: "Hero section",
    features: "Features",
    platform: "Platform",
    how: "How it works",
    examples: "Menu examples",
    pricing: "Pricing",
    testimonials: "Testimonials",
    faq: "FAQ",
    cta: "Bottom section",
    footer: "Footer",
    seo: "SEO & Meta",
  },
  fields: {
    badge: "Badge / subtitle",
    title: "Main title",
    description: "Description",
    primary: "Primary button text",
    secondary: "Secondary button text",
    secondaryHref: "Secondary button link",
    eyebrow: "Section label",
    icon: "Icon",
    theme: "Menu picture",
    question: "Question",
    answer: "Answer",
    name: "Name",
    role: "Role",
    quote: "Quote",
    badgePlan: "Badge",
    blurb: "Short description",
    feature: "Feature label",
    cta: "Button text",
    email: "Contact email",
    phone: "Phone number",
    siteNameEn: "Website name (English)",
    siteNameAr: "اسم الموقع (العربية)",
    locationEn: "Location (English)",
    locationAr: "الموقع (العربية)",
    support: "Support URL",
    seoTitle: "Homepage title",
    seoDescription: "Meta description",
    ogTitle: "Open Graph title",
    ogDescription: "Open Graph description",
    index: "Allow search engines to index this page",
    body: "Description",
  },
  messages: {
    forbidden: "You do not have access to change the homepage.",
    invalid: "Check the fields and try again.",
    failed: "The homepage could not be saved.",
    unconfigured: "Homepage storage is not ready. Apply the latest database migration.",
    image_type: "Use a JPG, PNG, or WebP image.",
    image_too_large: "That image is larger than 1.5 MB.",
  },
  testimonialsEmpty: "No testimonials are stored. Add one only when you have a real quote and permission to publish the person’s name.",
  priceNote: "Prices, currencies, and plan limits stay on the plan record. This editor only changes how a plan is presented.",
  socials: "Social links",
  websiteInfo: "Website information",
  websiteInfoHint: "Basic information about your website and contact details.",
  logoTitle: "Logo",
  logoHint: "Upload your website logo. It will appear in the header and footer.",
  changeLogo: "Change logo",
  iconTitle: "Website icon",
  iconHint: "Upload the icon shown in the browser tab. ICO, PNG, JPG, or WebP. Maximum 1.5 MB. Save the homepage after uploading.",
  changeIcon: "Change icon",
  colorTitle: "Main color",
  colorHint: "Default color for the site and for accounts that have not chosen their own color.",
  colorCustom: "Custom color",
  loaderTitle: "Loader",
  loaderHint: "Upload the image shown while pages open. Save the homepage after uploading.",
  changeLoader: "Change loader",
  loaderImageHint: "GIF, SVG, PNG, JPG, or WebP. Maximum 1.5 MB.",
  contactTitle: "Contact information",
  contactHint: "This information will appear on your public website.",
  socialHint: "Add your social media links. Only enabled links will appear on your website.",
  networks: {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    x: "X (Twitter)",
    linkedin: "LinkedIn",
    youtube: "YouTube",
  },
  footerLinks: {
    title: "Footer navigation",
    hint: "Manage the links that appear in your website footer. You can link to page sections or external websites.",
    autoTitle: "Internal section links are generated automatically",
    autoHint: "Select a page section from the list and the correct link (e.g. #features) will be created for you.",
    addLink: "Add link",
    addSection: "Link to page section",
    addSectionHint: "Link to a section on this page (e.g. Features)",
    addExternal: "Link to external website",
    addExternalHint: "Link to any external URL (e.g. https://...)",
    show: "Show",
    labelEn: "Label (English)",
    labelAr: "Label (Arabic)",
    linkType: "Link type",
    destination: "Destination",
    preview: "Preview / Status",
    actions: "Actions",
    pageSection: "Page section",
    externalUrl: "External URL",
    sectionFound: "Section found",
    sectionMissing: "Section not found",
    externalOk: "External link",
    externalInvalid: "Enter a valid URL",
    availableTitle: "Available page sections",
    availableHint: "These are the sections you can link to from the footer. If a section is hidden, its link will not work.",
    copyLink: "Copy link",
    copied: "Copied",
    contactSection: "Contact section",
    descriptionEn: "Description (English)",
    descriptionAr: "Description (Arabic)",
    descriptionFr: "Description (French)",
  },
};

const arabic: HomepageEditorCopy = {
  title: "محرر الصفحة الرئيسية",
  description: "أدِر محتوى الصفحة العامة ومظهرها.",
  viewLive: "عرض الموقع",
  save: "حفظ التغييرات",
  saving: "جارٍ الحفظ…",
  saved: "تم حفظ الصفحة الرئيسية.",
  unsaved: "تغييرات غير محفوظة",
  preview: "معاينة",
  edit: "تحرير",
  desktop: "سطح المكتب",
  mobile: "الجوال",
  english: "English",
  arabic: "العربية",
  french: "الفرنسية",
  enabled: "ظاهرة في الموقع",
  add: "إضافة",
  remove: "حذف",
  cancel: "إلغاء",
  confirmRemove: "حذف هذا العنصر؟",
  moveUp: "تحريك للأعلى",
  moveDown: "تحريك للأسفل",
  empty: "لا يوجد محتوى منشور في هذا القسم بعد.",
  invalidStored: "تعذرت قراءة الصفحة المحفوظة. أنت تحرّر المحتوى الافتراضي، والحفظ سيستبدل المستند المخزّن.",
  heroImage: "صورة المقدمة",
  changeImage: "تغيير الصورة",
  removeImage: "حذف الصورة",
  imageHint: "JPG أو PNG أو WebP. الحد الأقصى 1.5 ميغابايت.",
  alt: "النص البديل",
  sections: {
    website: "الموقع",
    hero: "قسم البداية",
    features: "المزايا",
    platform: "المنصة",
    how: "كيف يعمل",
    examples: "أمثلة القوائم",
    pricing: "الأسعار",
    testimonials: "الآراء",
    faq: "الأسئلة",
    cta: "القسم السفلي",
    footer: "التذييل",
    seo: "الظهور والبيانات",
  },
  fields: {
    badge: "الشارة",
    title: "العنوان",
    description: "الوصف",
    primary: "نص الزر الأساسي",
    secondary: "نص الزر الثانوي",
    secondaryHref: "رابط الزر الثانوي",
    eyebrow: "عنوان القسم الصغير",
    icon: "الأيقونة",
    theme: "صورة القائمة",
    question: "السؤال",
    answer: "الجواب",
    name: "الاسم",
    role: "الصفة",
    quote: "الاقتباس",
    badgePlan: "الشارة",
    blurb: "وصف قصير",
    feature: "ميزة",
    cta: "نص الزر",
    email: "بريد التواصل",
    phone: "رقم الهاتف",
    siteNameEn: "اسم الموقع (الإنجليزية)",
    siteNameAr: "اسم الموقع (العربية)",
    locationEn: "الموقع (الإنجليزية)",
    locationAr: "الموقع (العربية)",
    support: "رابط الدعم",
    seoTitle: "عنوان الصفحة",
    seoDescription: "وصف الميتا",
    ogTitle: "عنوان المشاركة",
    ogDescription: "وصف المشاركة",
    index: "السماح لمحركات البحث بفهرسة هذه الصفحة",
    body: "الوصف",
  },
  messages: {
    forbidden: "ليست لديك صلاحية تعديل الصفحة الرئيسية.",
    invalid: "راجع الحقول ثم أعد المحاولة.",
    failed: "تعذر حفظ الصفحة الرئيسية.",
    unconfigured: "تخزين الصفحة الرئيسية غير جاهز. طبّق آخر ترحيل لقاعدة البيانات.",
    image_type: "استخدم صورة JPG أو PNG أو WebP.",
    image_too_large: "الصورة أكبر من 1.5 ميغابايت.",
  },
  testimonialsEmpty: "لا توجد آراء محفوظة. أضف رأيًا فقط عندما يكون اقتباسًا حقيقيًا ولديك إذن بنشر اسم صاحبه.",
  priceNote: "تبقى الأسعار والعملات وحدود الخطة في سجل الخطة. هذا المحرر يغيّر طريقة العرض فقط.",
  socials: "روابط التواصل",
  websiteInfo: "معلومات الموقع",
  websiteInfoHint: "المعلومات الأساسية عن موقعك وبيانات التواصل.",
  logoTitle: "الشعار",
  logoHint: "ارفع شعار الموقع. سيظهر في الترويسة والتذييل.",
  changeLogo: "تغيير الشعار",
  iconTitle: "أيقونة الموقع",
  iconHint: "ارفع الأيقونة التي تظهر في تبويب المتصفح. ICO أو PNG أو JPG أو WebP. الحد الأقصى 1.5 ميغابايت. احفظ الصفحة بعد الرفع.",
  changeIcon: "تغيير الأيقونة",
  colorTitle: "اللون الرئيسي",
  colorHint: "اللون الافتراضي للموقع وللحسابات التي لم تختر لونها بعد.",
  colorCustom: "لون مخصص",
  loaderTitle: "مؤشر التحميل",
  loaderHint: "ارفع الصورة التي تظهر أثناء فتح الصفحات. احفظ الصفحة بعد الرفع.",
  changeLoader: "تغيير المؤشر",
  loaderImageHint: "GIF أو SVG أو PNG أو JPG أو WebP. الحد الأقصى 1.5 ميغابايت.",
  contactTitle: "معلومات التواصل",
  contactHint: "ستظهر هذه المعلومات في الموقع العام.",
  socialHint: "أضف روابط التواصل. تظهر الروابط المفعّلة فقط في الموقع.",
  networks: {
    instagram: "إنستغرام",
    facebook: "فيسبوك",
    tiktok: "تيك توك",
    x: "إكس (تويتر)",
    linkedin: "لينكدإن",
    youtube: "يوتيوب",
  },
  footerLinks: {
    title: "روابط التذييل",
    hint: "أدر الروابط التي تظهر في تذييل الموقع. يمكنك الربط بأقسام الصفحة أو بمواقع خارجية.",
    autoTitle: "روابط الأقسام الداخلية تُنشأ تلقائيًا",
    autoHint: "اختر قسمًا من القائمة وسيتم إنشاء الرابط الصحيح (مثل #features) لك.",
    addLink: "إضافة رابط",
    addSection: "رابط إلى قسم في الصفحة",
    addSectionHint: "اربط بقسم في هذه الصفحة (مثل المزايا)",
    addExternal: "رابط إلى موقع خارجي",
    addExternalHint: "اربط بأي عنوان خارجي (مثل https://...)",
    show: "إظهار",
    labelEn: "التسمية (الإنجليزية)",
    labelAr: "التسمية (العربية)",
    linkType: "نوع الرابط",
    destination: "الوجهة",
    preview: "المعاينة / الحالة",
    actions: "إجراءات",
    pageSection: "قسم في الصفحة",
    externalUrl: "رابط خارجي",
    sectionFound: "القسم موجود",
    sectionMissing: "القسم غير موجود",
    externalOk: "رابط خارجي",
    externalInvalid: "أدخل رابطًا صالحًا",
    availableTitle: "أقسام الصفحة المتاحة",
    availableHint: "هذه الأقسام التي يمكنك الربط بها من التذييل. إذا كان القسم مخفيًا فلن يعمل رابطه.",
    copyLink: "نسخ الرابط",
    copied: "تم النسخ",
    contactSection: "قسم التواصل",
    descriptionEn: "الوصف (الإنجليزية)",
    descriptionAr: "الوصف (العربية)",
    descriptionFr: "الوصف (الفرنسية)",
  },
};

const french: HomepageEditorCopy = {
  title: "Éditeur de la page d’accueil",
  description: "Gérez le contenu et l’apparence de votre page d’accueil publique.",
  viewLive: "Voir le site en ligne",
  save: "Enregistrer les modifications",
  saving: "Enregistrement…",
  saved: "La page d’accueil a été enregistrée.",
  unsaved: "Modifications non enregistrées",
  preview: "Aperçu",
  edit: "Modifier",
  desktop: "Ordinateur",
  mobile: "Mobile",
  english: "English",
  arabic: "العربية",
  french: "Français",
  enabled: "Visible sur le site",
  add: "Ajouter",
  remove: "Supprimer",
  cancel: "Annuler",
  confirmRemove: "Supprimer cet élément ?",
  moveUp: "Monter",
  moveDown: "Descendre",
  empty: "Rien n’est encore publié dans cette section.",
  invalidStored: "La page d’accueil enregistrée n’a pas pu être lue. Vous modifiez le contenu par défaut, et l’enregistrement remplacera le document stocké.",
  heroImage: "Image principale",
  changeImage: "Changer l’image",
  removeImage: "Supprimer l’image",
  imageHint: "JPG, PNG ou WebP. 1,5 Mo maximum.",
  alt: "Texte alternatif",
  sections: {
    website: "Site web",
    hero: "Section principale",
    features: "Fonctionnalités",
    platform: "Plateforme",
    how: "Comment ça marche",
    examples: "Exemples de menus",
    pricing: "Tarifs",
    testimonials: "Témoignages",
    faq: "FAQ",
    cta: "Section du bas",
    footer: "Pied de page",
    seo: "SEO et métadonnées",
  },
  fields: {
    badge: "Badge / sous-titre",
    title: "Titre principal",
    description: "Description",
    primary: "Texte du bouton principal",
    secondary: "Texte du bouton secondaire",
    secondaryHref: "Lien du bouton secondaire",
    eyebrow: "Libellé de section",
    icon: "Icône",
    theme: "Image du menu",
    question: "Question",
    answer: "Réponse",
    name: "Nom",
    role: "Rôle",
    quote: "Citation",
    badgePlan: "Badge",
    blurb: "Courte description",
    feature: "Libellé de fonctionnalité",
    cta: "Texte du bouton",
    email: "E-mail de contact",
    phone: "Numéro de téléphone",
    siteNameEn: "Nom du site (anglais)",
    siteNameAr: "اسم الموقع (العربية)",
    locationEn: "Lieu (anglais)",
    locationAr: "الموقع (العربية)",
    support: "URL d’assistance",
    seoTitle: "Titre de la page d’accueil",
    seoDescription: "Méta-description",
    ogTitle: "Titre Open Graph",
    ogDescription: "Description Open Graph",
    index: "Autoriser les moteurs de recherche à indexer cette page",
    body: "Description",
  },
  messages: {
    forbidden: "Vous n’avez pas accès pour modifier la page d’accueil.",
    invalid: "Vérifiez les champs et réessayez.",
    failed: "La page d’accueil n’a pas pu être enregistrée.",
    unconfigured: "Le stockage de la page d’accueil n’est pas prêt. Appliquez la dernière migration de la base de données.",
    image_type: "Utilisez une image JPG, PNG ou WebP.",
    image_too_large: "Cette image dépasse 1,5 Mo.",
  },
  testimonialsEmpty: "Aucun témoignage n’est enregistré. Ajoutez-en un uniquement si vous disposez d’une citation réelle et de l’autorisation de publier le nom de la personne.",
  priceNote: "Les prix, les devises et les limites d’offre restent dans la fiche de l’offre. Cet éditeur ne change que la façon dont une offre est présentée.",
  socials: "Liens sociaux",
  websiteInfo: "Informations du site",
  websiteInfoHint: "Informations de base sur votre site et vos coordonnées.",
  logoTitle: "Logo",
  logoHint: "Téléversez le logo de votre site. Il apparaîtra dans l’en-tête et le pied de page.",
  changeLogo: "Changer le logo",
  iconTitle: "Icône du site",
  iconHint: "Téléversez l’icône affichée dans l’onglet du navigateur. ICO, PNG, JPG ou WebP. 1,5 Mo maximum. Enregistrez la page d’accueil après le téléversement.",
  changeIcon: "Changer l’icône",
  colorTitle: "Couleur principale",
  colorHint: "Couleur par défaut du site et des comptes qui n’ont pas choisi leur propre couleur.",
  colorCustom: "Couleur personnalisée",
  loaderTitle: "Indicateur de chargement",
  loaderHint: "Téléversez l’image affichée pendant l’ouverture des pages. Enregistrez la page d’accueil après le téléversement.",
  changeLoader: "Changer l’indicateur",
  loaderImageHint: "GIF, SVG, PNG, JPG ou WebP. 1,5 Mo maximum.",
  contactTitle: "Coordonnées",
  contactHint: "Ces informations apparaîtront sur votre site public.",
  socialHint: "Ajoutez vos liens de réseaux sociaux. Seuls les liens activés apparaîtront sur votre site.",
  networks: {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    x: "X (Twitter)",
    linkedin: "LinkedIn",
    youtube: "YouTube",
  },
  footerLinks: {
    title: "Navigation du pied de page",
    hint: "Gérez les liens qui apparaissent dans le pied de page de votre site. Vous pouvez lier des sections de la page ou des sites externes.",
    autoTitle: "Les liens vers les sections internes sont générés automatiquement",
    autoHint: "Sélectionnez une section de la page dans la liste et le lien correct (par ex. #features) sera créé pour vous.",
    addLink: "Ajouter un lien",
    addSection: "Lien vers une section de la page",
    addSectionHint: "Lier une section de cette page (par ex. Fonctionnalités)",
    addExternal: "Lien vers un site externe",
    addExternalHint: "Lier n’importe quelle URL externe (par ex. https://...)",
    show: "Afficher",
    labelEn: "Libellé (anglais)",
    labelAr: "Libellé (arabe)",
    linkType: "Type de lien",
    destination: "Destination",
    preview: "Aperçu / Statut",
    actions: "Actions",
    pageSection: "Section de la page",
    externalUrl: "URL externe",
    sectionFound: "Section trouvée",
    sectionMissing: "Section introuvable",
    externalOk: "Lien externe",
    externalInvalid: "Saisissez une URL valide",
    availableTitle: "Sections de page disponibles",
    availableHint: "Voici les sections vers lesquelles vous pouvez créer un lien depuis le pied de page. Si une section est masquée, son lien ne fonctionnera pas.",
    copyLink: "Copier le lien",
    copied: "Copié",
    contactSection: "Section contact",
    descriptionEn: "Description (anglais)",
    descriptionAr: "Description (arabe)",
    descriptionFr: "Description (français)",
  },
};

export function homepageEditorCopy(locale: Locale): HomepageEditorCopy {
  if (locale === "fr") return french;
  return locale === "ar" ? arabic : english;
}
