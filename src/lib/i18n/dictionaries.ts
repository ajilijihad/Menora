import type { MessageCode } from "@/lib/auth/messages";

import { appearanceCopyAr, appearanceCopyEn, appearanceCopyFr, type AppearanceCopy } from "./appearance-copy";
import { businessCopyAr, businessCopyEn, businessCopyFr, type BusinessCopy } from "./business-copy";
import { menuCopyAr, menuCopyEn, menuCopyFr, type MenuCopy } from "./menu-copy";
import { publicMenuCopyAr, publicMenuCopyEn, publicMenuCopyFr, type PublicMenuCopy } from "./public-menu-copy";
import { adminCopyAr, adminCopyEn, adminCopyFr, type AdminCopy } from "./admin-copy";
import { billingCopyAr, billingCopyEn, billingCopyFr, type BillingCopy } from "./billing-copy";
import { dashboardCopyAr, dashboardCopyEn, dashboardCopyFr, type DashboardCopy } from "./dashboard-copy";
import { insightsCopyAr, insightsCopyEn, insightsCopyFr, type InsightsCopy } from "./insights-copy";
import { ordersCopyAr, ordersCopyEn, ordersCopyFr, type OrdersCopy } from "./orders-copy";
import { posCopyAr, posCopyEn, posCopyFr, type PosCopy } from "./pos-copy";
import { qrCopyAr, qrCopyEn, qrCopyFr, type QrCopy } from "./qr-copy";
import { adsCopyAr, adsCopyEn, adsCopyFr, type AdsCopy } from "./ads-copy";
import { reviewsCopyAr, reviewsCopyEn, reviewsCopyFr, type ReviewsCopy } from "./reviews-copy";
import {
  customersCopyAr,
  customersCopyEn,
  customersCopyFr,
  type CustomersCopy,
} from "./customers-copy";
import {
  notificationsCopyAr,
  notificationsCopyEn,
  notificationsCopyFr,
  type NotificationsCopy,
} from "./notifications-copy";
import {
  reservationsCopyAr,
  reservationsCopyEn,
  reservationsCopyFr,
  type ReservationsCopy,
} from "./reservations-copy";
import { tablesCopyAr, tablesCopyEn, tablesCopyFr, type TablesCopy } from "./tables-copy";
import { hrCopyAr, hrCopyEn, hrCopyFr, type HrCopy } from "./hr-copy";
import { expensesCopyAr, expensesCopyEn, expensesCopyFr, type ExpensesCopy } from "./expenses-copy";
import { reportsCopyAr, reportsCopyEn, reportsCopyFr, type ReportsCopy } from "./reports-copy";
import { teamCopyAr, teamCopyEn, teamCopyFr, type TeamCopy } from "./team-copy";
import type { Locale } from "./locales";

export type Dictionary = {
  brand: string;
  language: { switchTo: string };
  nav: {
    login: string;
    register: string;
    dashboard: string;
    profile: string;
    logout: string;
    admin: string;
  };
  home: {
    title: string;
    description: string;
  };
  auth: {
    loginTitle: string;
    registerTitle: string;
    registerDescription: string;
    registerPanelTitle: string;
    fullName: string;
    namePlaceholder: string;
    createPasswordPlaceholder: string;
    confirmPasswordPlaceholder: string;
    newPasswordPlaceholder: string;
    confirmNewPasswordPlaceholder: string;
    securityNote: string;
    ruleLength: string;
    ruleLetter: string;
    ruleNumber: string;
    ruleUncommon: string;
    forgotTitle: string;
    resetTitle: string;
    resetDescription: string;
    verifyTitle: string;
    profileDescription: string;
    emailStatus: string;
    verified: string;
    unverified: string;
    changePicture: string;
    removePicture: string;
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    passwordHint: string;
    submitLogin: string;
    submitRegister: string;
    submitForgot: string;
    submitReset: string;
    submitProfile: string;
    submitResend: string;
    pending: string;
    forgotLink: string;
    recoverTitle: string;
    recoverBody: string;
    forgotHeading: string;
    forgotLead: string;
    checkEmailTitle: string;
    checkEmailBody: string;
    inboxTitle: string;
    resendEmail: string;
    resendWait: string;
    welcomeTitle: string;
    welcomeBody: string;
    featureMenu: string;
    featureMenuBody: string;
    featureCustomers: string;
    featureCustomersBody: string;
    featureGrow: string;
    featureGrowBody: string;
    loginHeading: string;
    loginSubtitle: string;
    emailAddress: string;
    loginIdentifier: string;
    emailPlaceholder: string;
    loginIdentifierPlaceholder: string;
    passwordPlaceholder: string;
    rememberMe: string;
    showPassword: string;
    hidePassword: string;
    language: string;
    mealAlt: string;
    noAccount: string;
    hasAccount: string;
    backToLogin: string;
    resendDescription: string;
  };
  messages: Record<MessageCode, string>;
  dashboard: DashboardCopy;
  admin: AdminCopy;
  states: {
    loading: string;
    notFoundTitle: string;
    notFoundDescription: string;
    backHome: string;
    errorTitle: string;
    errorDescription: string;
    retry: string;
  };
  business: BusinessCopy;
  menu: MenuCopy;
  publicMenu: PublicMenuCopy;
  appearance: AppearanceCopy;
  qr: QrCopy;
  billing: BillingCopy;
  insights: InsightsCopy;
  orders: OrdersCopy;
  pos: PosCopy;
  tables: TablesCopy;
  reservations: ReservationsCopy;
  notifications: NotificationsCopy;
  customers: CustomersCopy;
  ads: AdsCopy;
  reviews: ReviewsCopy;
  hr: HrCopy;
  expenses: ExpensesCopy;
  reports: ReportsCopy;
  team: TeamCopy;
  calendar: {
    clear: string;
    today: string;
    previousMonth: string;
    nextMonth: string;
    chooseMonth: string;
  };
};

const en = {
  brand: "Menor",
  language: { switchTo: "Language" },
  nav: {
    login: "Log in",
    register: "Create account",
    dashboard: "Dashboard",
    profile: "Profile",
    logout: "Log out",
    admin: "Admin",
  },
  home: {
    title: "Digital menus for every location.",
    description:
      "Menor hosts digital menus for restaurants and multi-location businesses. Public menus stay open without an account.",
  },
  auth: {
    loginTitle: "Log in",
    registerTitle: "Create your account",
    registerDescription: "Enter your name, email, and a password. We will email you a confirmation link.",
    registerPanelTitle: "Create your account to get started",
    fullName: "Full name",
    namePlaceholder: "Enter your full name",
    createPasswordPlaceholder: "Create a password",
    confirmPasswordPlaceholder: "Confirm your password",
    newPasswordPlaceholder: "Enter your new password",
    confirmNewPasswordPlaceholder: "Confirm your new password",
    securityNote: "Your account security matters.",
    ruleLength: "At least 8 characters",
    ruleLetter: "At least one letter",
    ruleNumber: "At least one number",
    ruleUncommon: "No common passwords",
    forgotTitle: "Reset your password",
    resetTitle: "Choose a new password",
    resetDescription: "This link opened a recovery session. Set a new password to continue.",
    verifyTitle: "Check your email",
    profileDescription: "Update the name on your account. Your email stays tied to sign-in and cannot be changed here.",
    emailStatus: "Email status",
    verified: "Verified",
    unverified: "Unverified",
    changePicture: "Change picture",
    removePicture: "Remove picture",
    name: "Name",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm password",
    passwordHint: "Use at least 8 characters, including a letter and a number.",
    submitLogin: "Log in",
    submitRegister: "Create account",
    submitForgot: "Send reset link",
    submitReset: "Update password",
    submitProfile: "Save name",
    submitResend: "Resend confirmation",
    pending: "Please wait",
    forgotLink: "Forgot password?",
    recoverTitle: "Get back to your account",
    recoverBody: "Reset your password and continue managing your menu with Menor.",
    forgotHeading: "Forgot your password?",
    forgotLead: "No worries, we'll send you a password reset link to your email address.",
    checkEmailTitle: "Check your email",
    checkEmailBody: "We'll send you a link to reset your password. If you don't see the email, check your spam folder.",
    inboxTitle: "Check your inbox",
    resendEmail: "Resend email",
    resendWait: "Resend email in {seconds}s",
    welcomeTitle: "Welcome back!",
    welcomeBody: "Manage your menu, attract more customers, and grow your business with Menor.",
    featureMenu: "Easy menu management",
    featureMenuBody: "Update your menu, prices, and photos anytime.",
    featureCustomers: "Attract more customers",
    featureCustomersBody: "Get a beautiful online menu with QR code.",
    featureGrow: "Grow your business",
    featureGrowBody: "Powerful tools to help you succeed.",
    loginHeading: "Log in to your account",
    loginSubtitle: "Welcome back! Please enter your details to continue.",
    emailAddress: "Email address",
    loginIdentifier: "Email or staff ID",
    emailPlaceholder: "Enter your email address",
    loginIdentifierPlaceholder: "Email or staff ID",
    passwordPlaceholder: "Enter your password",
    rememberMe: "Remember me",
    showPassword: "Show password",
    hidePassword: "Hide password",
    language: "Language",
    mealAlt: "Grilled chicken salad on a restaurant plate",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    backToLogin: "Back to log in",
    resendDescription: "Didn't get the message? Send it again.",
  },
  messages: {
    name_required: "Enter your name.",
    name_too_long: "Use a shorter name.",
    email_invalid: "Enter a valid email address.",
    password_short: "Use at least 8 characters.",
    password_long: "Use a password of 72 characters or fewer.",
    password_weak: "Include both a letter and a number.",
    password_common: "Choose a less common password.",
    password_mismatch: "Those passwords do not match.",
    invalid_credentials: "That email and password do not match.",
    email_unconfirmed: "Confirm your email before logging in.",
    email_taken: "An account with this email already exists. Try logging in.",
    business_account: "This is a restaurant account. Ordering needs a separate customer account with a different email.",
    rate_limited: "Too many attempts. Wait a few minutes and try again.",
    unconfigured: "Sign-in is not configured in this environment yet.",
    auth_failed: "We could not complete that request. Try again.",
    profile_failed: "We could not save your profile.",
    profile_missing: "Your profile is not available yet.",
    profile_saved: "Your profile was saved.",
    image_type: "Use a JPEG, PNG, or WebP image.",
    image_too_large: "Use an image of 1.5 MB or less.",
    image_failed: "We could not save that picture.",
    verify_failed: "That confirmation link is invalid or has expired.",
    session_expired: "This reset link has expired. Request a new one.",
    password_updated: "Your password was updated.",
    reset_sent: "If an account exists for this email address, you'll receive a password reset link shortly.",
    check_email: "We sent a confirmation message. Open the link to finish creating your account.",
  },
  dashboard: dashboardCopyEn,
  admin: adminCopyEn,
  states: {
    loading: "Loading",
    notFoundTitle: "Page not found",
    notFoundDescription: "This address does not match a page. Check the link, or return home.",
    backHome: "Back to home",
    errorTitle: "Something went wrong",
    errorDescription: "This page could not be loaded. Try again.",
    retry: "Try again",
  },
  business: businessCopyEn,
  menu: menuCopyEn,
  publicMenu: publicMenuCopyEn,
  appearance: appearanceCopyEn,
  qr: qrCopyEn,
  billing: billingCopyEn,
  insights: insightsCopyEn,
  orders: ordersCopyEn,
  pos: posCopyEn,
  tables: tablesCopyEn,
  reservations: reservationsCopyEn,
  notifications: notificationsCopyEn,
  customers: customersCopyEn,
  ads: adsCopyEn,
  reviews: reviewsCopyEn,
  hr: hrCopyEn,
  expenses: expensesCopyEn,
  team: teamCopyEn,
  reports: reportsCopyEn,
  calendar: {
    clear: "Clear",
    today: "Today",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    chooseMonth: "Choose month",
  },
} satisfies Dictionary;

const ar = {
  brand: "مينور",
  language: { switchTo: "اللغة" },
  nav: {
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    dashboard: "لوحة التحكم",
    profile: "الملف الشخصي",
    logout: "تسجيل الخروج",
    admin: "الإدارة",
  },
  home: {
    title: "قوائم رقمية لكل فرع.",
    description:
      "تستضيف مينور القوائم الرقمية للمطاعم والأعمال متعددة الفروع. تبقى القوائم العامة متاحة بدون حساب.",
  },
  auth: {
    loginTitle: "تسجيل الدخول",
    registerTitle: "أنشئ حسابك",
    registerDescription: "أدخل اسمك وبريدك وكلمة المرور. سنرسل إليك رابط تأكيد.",
    registerPanelTitle: "أنشئ حسابك للبدء",
    fullName: "الاسم الكامل",
    namePlaceholder: "أدخل اسمك الكامل",
    createPasswordPlaceholder: "أنشئ كلمة مرور",
    confirmPasswordPlaceholder: "أكد كلمة المرور",
    newPasswordPlaceholder: "أدخل كلمة المرور الجديدة",
    confirmNewPasswordPlaceholder: "أكد كلمة المرور الجديدة",
    securityNote: "أمان حسابك مهم.",
    ruleLength: "8 أحرف على الأقل",
    ruleLetter: "حرف واحد على الأقل",
    ruleNumber: "رقم واحد على الأقل",
    ruleUncommon: "ليست كلمة مرور شائعة",
    forgotTitle: "إعادة تعيين كلمة المرور",
    resetTitle: "اختر كلمة مرور جديدة",
    resetDescription: "فتح هذا الرابط جلسة استعادة. عيّن كلمة مرور جديدة للمتابعة.",
    verifyTitle: "تحقق من بريدك",
    profileDescription: "حدّث الاسم في حسابك. يبقى البريد مرتبطًا بتسجيل الدخول ولا يمكن تغييره هنا.",
    emailStatus: "حالة البريد",
    verified: "موثّق",
    unverified: "غير موثّق",
    changePicture: "تغيير الصورة",
    removePicture: "إزالة الصورة",
    name: "الاسم",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    passwordHint: "استخدم 8 أحرف على الأقل، مع حرف ورقم.",
    submitLogin: "تسجيل الدخول",
    submitRegister: "إنشاء الحساب",
    submitForgot: "إرسال رابط إعادة التعيين",
    submitReset: "تحديث كلمة المرور",
    submitProfile: "حفظ الاسم",
    submitResend: "إعادة إرسال التأكيد",
    pending: "يرجى الانتظار",
    forgotLink: "نسيت كلمة المرور؟",
    recoverTitle: "استعد الوصول إلى حسابك",
    recoverBody: "أعد تعيين كلمة المرور وتابع إدارة قائمتك مع مينور.",
    forgotHeading: "نسيت كلمة المرور؟",
    forgotLead: "لا تقلق، سنرسل رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.",
    checkEmailTitle: "تحقق من بريدك",
    checkEmailBody: "سنرسل إليك رابطًا لإعادة تعيين كلمة المرور. إذا لم تجد الرسالة، تحقق من مجلد الرسائل غير المرغوب فيها.",
    inboxTitle: "تحقق من صندوق الوارد",
    resendEmail: "إعادة إرسال البريد",
    resendWait: "إعادة الإرسال خلال {seconds} ث",
    welcomeTitle: "مرحبًا بعودتك!",
    welcomeBody: "أدِر قائمتك، واجذب المزيد من الزبائن، وطوّر عملك مع مينور.",
    featureMenu: "إدارة سهلة للقائمة",
    featureMenuBody: "حدّث القائمة والأسعار والصور في أي وقت.",
    featureCustomers: "اجذب المزيد من الزبائن",
    featureCustomersBody: "احصل على قائمة إلكترونية أنيقة مع رمز QR.",
    featureGrow: "طوّر عملك",
    featureGrowBody: "أدوات قوية تساعدك على النجاح.",
    loginHeading: "سجّل الدخول إلى حسابك",
    loginSubtitle: "مرحبًا بعودتك! أدخل بياناتك للمتابعة.",
    emailAddress: "البريد الإلكتروني",
    loginIdentifier: "البريد أو معرف الموظف",
    emailPlaceholder: "أدخل بريدك الإلكتروني",
    loginIdentifierPlaceholder: "البريد أو معرف الموظف",
    passwordPlaceholder: "أدخل كلمة المرور",
    rememberMe: "تذكرني",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    language: "اللغة",
    mealAlt: "طبق سلطة دجاج مشوي",
    noAccount: "ليس لديك حساب؟",
    hasAccount: "لديك حساب بالفعل؟",
    backToLogin: "العودة لتسجيل الدخول",
    resendDescription: "لم تصلك الرسالة؟ أعد إرسالها.",
  },
  messages: {
    name_required: "أدخل اسمك.",
    name_too_long: "استخدم اسمًا أقصر.",
    email_invalid: "أدخل بريدًا إلكترونيًا صالحًا.",
    password_short: "استخدم 8 أحرف على الأقل.",
    password_long: "استخدم كلمة مرور من 72 حرفًا أو أقل.",
    password_weak: "أضف حرفًا ورقمًا.",
    password_common: "اختر كلمة مرور أقل شيوعًا.",
    password_mismatch: "كلمتا المرور غير متطابقتين.",
    invalid_credentials: "البريد أو كلمة المرور غير صحيحة.",
    email_unconfirmed: "أكّد بريدك الإلكتروني قبل تسجيل الدخول.",
    email_taken: "يوجد حساب بهذا البريد. جرّب تسجيل الدخول.",
    business_account: "هذا حساب مطعم. الطلب يحتاج حساب عميل منفصل بإيميل آخر.",
    rate_limited: "محاولات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.",
    unconfigured: "تسجيل الدخول غير مُعد في هذه البيئة بعد.",
    auth_failed: "تعذر إكمال الطلب. حاول مرة أخرى.",
    profile_failed: "تعذر حفظ الملف الشخصي.",
    profile_missing: "الملف الشخصي غير متاح بعد.",
    profile_saved: "تم حفظ الملف الشخصي.",
    image_type: "استخدم صورة JPEG أو PNG أو WebP.",
    image_too_large: "استخدم صورة بحجم 1.5 ميغابايت أو أقل.",
    image_failed: "تعذر حفظ الصورة.",
    verify_failed: "رابط التأكيد غير صالح أو انتهت صلاحيته.",
    session_expired: "انتهت صلاحية رابط إعادة التعيين. اطلب رابطًا جديدًا.",
    password_updated: "تم تحديث كلمة المرور.",
    reset_sent: "إذا كان هناك حساب لهذا البريد، فسيصلك رابط إعادة تعيين كلمة المرور قريبًا.",
    check_email: "أرسلنا رسالة تأكيد. افتح الرابط لإكمال إنشاء الحساب.",
  },
  dashboard: dashboardCopyAr,
  admin: adminCopyAr,
  states: {
    loading: "جار التحميل",
    notFoundTitle: "الصفحة غير موجودة",
    notFoundDescription: "هذا العنوان لا يطابق أي صفحة. تحقق من الرابط أو عد إلى الرئيسية.",
    backHome: "العودة إلى الرئيسية",
    errorTitle: "حدث خطأ",
    errorDescription: "تعذر تحميل هذه الصفحة. حاول مرة أخرى.",
    retry: "حاول مرة أخرى",
  },
  business: businessCopyAr,
  menu: menuCopyAr,
  publicMenu: publicMenuCopyAr,
  appearance: appearanceCopyAr,
  qr: qrCopyAr,
  billing: billingCopyAr,
  insights: insightsCopyAr,
  orders: ordersCopyAr,
  pos: posCopyAr,
  tables: tablesCopyAr,
  reservations: reservationsCopyAr,
  notifications: notificationsCopyAr,
  customers: customersCopyAr,
  ads: adsCopyAr,
  reviews: reviewsCopyAr,
  hr: hrCopyAr,
  expenses: expensesCopyAr,
  reports: reportsCopyAr,
  team: teamCopyAr,
  calendar: {
    clear: "مسح",
    today: "اليوم",
    previousMonth: "الشهر السابق",
    nextMonth: "الشهر التالي",
    chooseMonth: "اختيار الشهر",
  },
} satisfies Dictionary;

const fr = {
  brand: "Menor",
  language: { switchTo: "Langue" },
  nav: {
    login: "Connexion",
    register: "Créer un compte",
    dashboard: "Tableau de bord",
    profile: "Profil",
    logout: "Déconnexion",
    admin: "Admin",
  },
  home: {
    title: "Des menus numériques pour chaque établissement.",
    description:
      "Menor héberge les menus numériques des restaurants et des entreprises multi-sites. Les menus publics restent accessibles sans compte.",
  },
  auth: {
    loginTitle: "Connexion",
    registerTitle: "Créez votre compte",
    registerDescription: "Saisissez votre nom, votre e-mail et un mot de passe. Nous vous enverrons un lien de confirmation.",
    registerPanelTitle: "Créez votre compte pour commencer",
    fullName: "Nom complet",
    namePlaceholder: "Saisissez votre nom complet",
    createPasswordPlaceholder: "Créez un mot de passe",
    confirmPasswordPlaceholder: "Confirmez votre mot de passe",
    newPasswordPlaceholder: "Saisissez votre nouveau mot de passe",
    confirmNewPasswordPlaceholder: "Confirmez votre nouveau mot de passe",
    securityNote: "La sécurité de votre compte compte.",
    ruleLength: "Au moins 8 caractères",
    ruleLetter: "Au moins une lettre",
    ruleNumber: "Au moins un chiffre",
    ruleUncommon: "Pas de mot de passe courant",
    forgotTitle: "Réinitialiser votre mot de passe",
    resetTitle: "Choisissez un nouveau mot de passe",
    resetDescription: "Ce lien a ouvert une session de récupération. Définissez un nouveau mot de passe pour continuer.",
    verifyTitle: "Vérifiez votre e-mail",
    profileDescription: "Mettez à jour le nom de votre compte. L'e-mail reste lié à la connexion et ne peut pas être modifié ici.",
    emailStatus: "Statut de l'e-mail",
    verified: "Vérifié",
    unverified: "Non vérifié",
    changePicture: "Changer la photo",
    removePicture: "Supprimer la photo",
    name: "Nom",
    email: "E-mail",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    passwordHint: "Utilisez au moins 8 caractères, dont une lettre et un chiffre.",
    submitLogin: "Connexion",
    submitRegister: "Créer un compte",
    submitForgot: "Envoyer le lien",
    submitReset: "Mettre à jour le mot de passe",
    submitProfile: "Enregistrer le nom",
    submitResend: "Renvoyer la confirmation",
    pending: "Veuillez patienter",
    forgotLink: "Mot de passe oublié ?",
    recoverTitle: "Retrouvez l'accès à votre compte",
    recoverBody: "Réinitialisez votre mot de passe et continuez à gérer votre menu avec Menor.",
    forgotHeading: "Mot de passe oublié ?",
    forgotLead: "Pas d'inquiétude, nous enverrons un lien de réinitialisation à votre adresse e-mail.",
    checkEmailTitle: "Vérifiez votre e-mail",
    checkEmailBody: "Nous vous enverrons un lien pour réinitialiser votre mot de passe. Si vous ne voyez pas l'e-mail, vérifiez vos indésirables.",
    inboxTitle: "Vérifiez votre boîte de réception",
    resendEmail: "Renvoyer l'e-mail",
    resendWait: "Renvoyer l'e-mail dans {seconds}s",
    welcomeTitle: "Bon retour !",
    welcomeBody: "Gérez votre menu, attirez plus de clients et développez votre activité avec Menor.",
    featureMenu: "Gestion simple du menu",
    featureMenuBody: "Mettez à jour le menu, les prix et les photos à tout moment.",
    featureCustomers: "Attirez plus de clients",
    featureCustomersBody: "Obtenez un beau menu en ligne avec un code QR.",
    featureGrow: "Développez votre activité",
    featureGrowBody: "Des outils puissants pour vous aider à réussir.",
    loginHeading: "Connectez-vous à votre compte",
    loginSubtitle: "Bon retour ! Saisissez vos informations pour continuer.",
    emailAddress: "Adresse e-mail",
    loginIdentifier: "E-mail ou identifiant du personnel",
    emailPlaceholder: "Saisissez votre adresse e-mail",
    loginIdentifierPlaceholder: "E-mail ou identifiant du personnel",
    passwordPlaceholder: "Saisissez votre mot de passe",
    rememberMe: "Se souvenir de moi",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    language: "Langue",
    mealAlt: "Salade de poulet grillé sur une assiette de restaurant",
    noAccount: "Vous n'avez pas de compte ?",
    hasAccount: "Vous avez déjà un compte ?",
    backToLogin: "Retour à la connexion",
    resendDescription: "Vous n'avez pas reçu le message ? Renvoyez-le.",
  },
  messages: {
    name_required: "Saisissez votre nom.",
    name_too_long: "Utilisez un nom plus court.",
    email_invalid: "Saisissez une adresse e-mail valide.",
    password_short: "Utilisez au moins 8 caractères.",
    password_long: "Utilisez un mot de passe de 72 caractères ou moins.",
    password_weak: "Incluez une lettre et un chiffre.",
    password_common: "Choisissez un mot de passe moins courant.",
    password_mismatch: "Les mots de passe ne correspondent pas.",
    invalid_credentials: "Cet e-mail et ce mot de passe ne correspondent pas.",
    email_unconfirmed: "Confirmez votre e-mail avant de vous connecter.",
    email_taken: "Un compte existe déjà avec cet e-mail. Essayez de vous connecter.",
    business_account: "Ceci est un compte restaurant. Pour commander, il faut un compte client distinct avec un autre e-mail.",
    rate_limited: "Trop de tentatives. Attendez quelques minutes puis réessayez.",
    unconfigured: "La connexion n'est pas encore configurée dans cet environnement.",
    auth_failed: "Nous n'avons pas pu terminer cette demande. Réessayez.",
    profile_failed: "Nous n'avons pas pu enregistrer votre profil.",
    profile_missing: "Votre profil n'est pas encore disponible.",
    profile_saved: "Votre profil a été enregistré.",
    image_type: "Utilisez une image JPEG, PNG ou WebP.",
    image_too_large: "Utilisez une image de 1,5 Mo ou moins.",
    image_failed: "Nous n'avons pas pu enregistrer cette photo.",
    verify_failed: "Ce lien de confirmation est invalide ou a expiré.",
    session_expired: "Ce lien de réinitialisation a expiré. Demandez-en un nouveau.",
    password_updated: "Votre mot de passe a été mis à jour.",
    reset_sent: "Si un compte existe pour cette adresse e-mail, vous recevrez bientôt un lien de réinitialisation.",
    check_email: "Nous avons envoyé un message de confirmation. Ouvrez le lien pour terminer la création du compte.",
  },
  dashboard: dashboardCopyFr,
  admin: adminCopyFr,
  states: {
    loading: "Chargement",
    notFoundTitle: "Page introuvable",
    notFoundDescription: "Cette adresse ne correspond à aucune page. Vérifiez le lien, ou revenez à l'accueil.",
    backHome: "Retour à l'accueil",
    errorTitle: "Une erreur s'est produite",
    errorDescription: "Cette page n'a pas pu être chargée. Réessayez.",
    retry: "Réessayer",
  },
  business: businessCopyFr,
  menu: menuCopyFr,
  publicMenu: publicMenuCopyFr,
  appearance: appearanceCopyFr,
  qr: qrCopyFr,
  billing: billingCopyFr,
  insights: insightsCopyFr,
  orders: ordersCopyFr,
  pos: posCopyFr,
  tables: tablesCopyFr,
  reservations: reservationsCopyFr,
  notifications: notificationsCopyFr,
  customers: customersCopyFr,
  ads: adsCopyFr,
  reviews: reviewsCopyFr,
  hr: hrCopyFr,
  expenses: expensesCopyFr,
  reports: reportsCopyFr,
  team: teamCopyFr,
  calendar: {
    clear: "Effacer",
    today: "Aujourd'hui",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    chooseMonth: "Choisir le mois",
  },
} satisfies Dictionary;

const dictionaries: Record<Locale, Dictionary> = { en, ar, fr };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
