import type { TeamFeature } from "@/lib/team/features";
import type { TeamRoleIcon } from "@/lib/team/role-icons";
import type { TeamMessageCode } from "@/lib/team/schema";

export type TeamCopy = {
  title: string;
  description: string;
  roles: string;
  addRole: string;
  editRole: string;
  deleteRole: string;
  deleteRoleTitle: string;
  deleteRoleBody: string;
  deleting: string;
  name: string;
  namePlaceholder: string;
  roleDescription: string;
  descriptionPlaceholder: string;
  roleIcon: string;
  roleIcons: Record<TeamRoleIcon, string>;
  permissions: string;
  permissionsHint: string;
  feature: string;
  actionView: string;
  actionCreate: string;
  actionEdit: string;
  actionDelete: string;
  selectAll: string;
  clearAll: string;
  save: string;
  saving: string;
  creating: string;
  cancel: string;
  emptyTitle: string;
  emptyDescription: string;
  staffCount: string;
  assignRole: string;
  noRole: string;
  welcomeTitle: string;
  welcomeBody: string;
  welcomeEmpty: string;
  noAccess: string;
  features: Record<TeamFeature, string>;
  messages: Record<TeamMessageCode, string>;
};

const featureEn: Record<TeamFeature, string> = {
  dashboard: "Dashboard",
  menu: "Menu",
  design: "Design & appearance",
  qr: "QR code",
  orders: "Orders",
  pos: "Point of sale",
  tables: "Tables",
  reservations: "Reservations",
  customers: "Customers",
  ads: "Ads",
  reviews: "Reviews",
  coupons: "Coupons",
  loyalty: "Loyalty",
  tax: "Tax / TVA",
  hr: "HR / Staff",
  expenses: "Expenses",
  profit: "Profit report",
  analytics: "Analytics",
  domain: "Domain",
  settings: "Settings",
  team: "Team roles",
};

const featureAr: Record<TeamFeature, string> = {
  dashboard: "لوحة التحكم",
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
  tax: "الضريبة / TVA",
  hr: "الموارد البشرية",
  expenses: "المصروفات",
  profit: "تقرير الأرباح",
  analytics: "التحليلات",
  domain: "النطاق",
  settings: "الإعدادات",
  team: "أدوار الفريق",
};

const featureFr: Record<TeamFeature, string> = {
  dashboard: "Tableau de bord",
  menu: "Menu",
  design: "Design et apparence",
  qr: "Code QR",
  orders: "Commandes",
  pos: "Point de vente",
  tables: "Tables",
  reservations: "Réservations",
  customers: "Clients",
  ads: "Publicités",
  reviews: "Avis",
  coupons: "Coupons",
  loyalty: "Fidélité",
  tax: "Taxe / TVA",
  hr: "RH / Personnel",
  expenses: "Dépenses",
  profit: "Rapport de bénéfices",
  analytics: "Analyses",
  domain: "Domaine",
  settings: "Paramètres",
  team: "Rôles d’équipe",
};

export const teamCopyEn: TeamCopy = {
  title: "Team roles",
  description: "Create roles and choose what each role can view, create, edit, or delete across the dashboard.",
  roles: "Roles",
  addRole: "Add role",
  editRole: "Edit role",
  deleteRole: "Delete role",
  deleteRoleTitle: "Delete this role?",
  deleteRoleBody: "Staff linked to this role will lose their permissions until you assign another role.",
  deleting: "Deleting…",
  name: "Role name",
  namePlaceholder: "e.g. Admin, Cashier",
  roleDescription: "Description",
  descriptionPlaceholder: "Optional short description",
  roleIcon: "Role icon",
  roleIcons: {
    shield: "Admin",
    clipboard: "Manager",
    wallet: "Cashier",
    palette: "Designer",
    chef: "Kitchen",
    utensils: "Waiter",
    bell: "Host",
    bike: "Delivery",
    calculator: "Accountant",
    megaphone: "Marketing",
    sparkles: "Cleaning",
    wrench: "Maintenance",
    calendar: "Reservations",
    package: "Inventory",
    headset: "Support",
    users: "Staff",
  },
  permissions: "Permissions",
  permissionsHint: "Tick what this role can do for each feature.",
  feature: "Feature",
  actionView: "View",
  actionCreate: "Create",
  actionEdit: "Edit",
  actionDelete: "Delete",
  selectAll: "Select all",
  clearAll: "Clear all",
  save: "Save role",
  saving: "Saving…",
  creating: "Creating…",
  cancel: "Cancel",
  emptyTitle: "No roles yet",
  emptyDescription: "Create a role, set permissions, then assign it to staff accounts from HR.",
  staffCount: "Staff with this role",
  assignRole: "Team role",
  noRole: "No role",
  welcomeTitle: "Welcome",
  welcomeBody: "You do not have access to the main dashboard. Use the links below or the sidebar to open the tools available for your role.",
  welcomeEmpty: "No tools are assigned to your role yet. Ask your manager to update your permissions.",
  noAccess: "You do not have permission to open this page.",
  features: featureEn,
  messages: {
    created: "Role created.",
    updated: "Role updated.",
    deleted: "Role deleted.",
    assigned: "Staff role updated.",
    forbidden: "You do not have permission to manage team roles.",
    plan_limit: "This plan has reached its team role limit.",
    no_access: "You do not have permission to open this page.",
    invalid: "Check the role name and permissions.",
    not_found: "Role not found.",
    name_taken: "A role with this name already exists.",
    name_required: "Role name is required.",
  },
};

export const teamCopyAr: TeamCopy = {
  title: "أدوار الفريق",
  description: "أنشئ أدواراً وحدد ما يمكن لكل دور تصفحه أو إضافته أو تعديله أو حذفه في لوحة التحكم.",
  roles: "الأدوار",
  addRole: "إضافة دور",
  editRole: "تعديل الدور",
  deleteRole: "حذف الدور",
  deleteRoleTitle: "حذف هذا الدور؟",
  deleteRoleBody: "الموظفون المرتبطون بهذا الدور سيفقدون صلاحياتهم حتى تعيّن دوراً آخر.",
  deleting: "جارٍ الحذف…",
  name: "اسم الدور",
  namePlaceholder: "مثال: Admin، كاشير",
  roleDescription: "الوصف",
  descriptionPlaceholder: "وصف قصير اختياري",
  roleIcon: "أيقونة الدور",
  roleIcons: {
    shield: "مدير",
    clipboard: "مشرف",
    wallet: "كاشير",
    palette: "مصمم",
    chef: "مطبخ",
    utensils: "نادل",
    bell: "استقبال",
    bike: "توصيل",
    calculator: "محاسب",
    megaphone: "تسويق",
    sparkles: "نظافة",
    wrench: "صيانة",
    calendar: "حجوزات",
    package: "مخزون",
    headset: "دعم",
    users: "موظف",
  },
  permissions: "الصلاحيات",
  permissionsHint: "حدد ما يمكن لهذا الدور فعله لكل ميزة.",
  feature: "الميزة",
  actionView: "تصفح",
  actionCreate: "إضافة",
  actionEdit: "تعديل",
  actionDelete: "حذف",
  selectAll: "تحديد الكل",
  clearAll: "مسح الكل",
  save: "حفظ الدور",
  saving: "جارٍ الحفظ…",
  creating: "جارٍ الإنشاء…",
  cancel: "إلغاء",
  emptyTitle: "لا توجد أدوار بعد",
  emptyDescription: "أنشئ دوراً وحدد الصلاحيات ثم اربطه بحسابات الموظفين من الموارد البشرية.",
  staffCount: "موظفون بهذا الدور",
  assignRole: "دور الفريق",
  noRole: "بدون دور",
  welcomeTitle: "مرحباً بك",
  welcomeBody: "ليس لديك صلاحية لدخول لوحة التحكم الرئيسية. استخدم الروابط أدناه أو الشريط الجانبي لفتح الأدوات المتاحة لدورك.",
  welcomeEmpty: "لا توجد أدوات مخصصة لدورك بعد. اطلب من المدير تحديث صلاحياتك.",
  noAccess: "ليس لديك صلاحية لفتح هذه الصفحة.",
  features: featureAr,
  messages: {
    created: "تم إنشاء الدور.",
    updated: "تم تحديث الدور.",
    deleted: "تم حذف الدور.",
    assigned: "تم تحديث دور الموظف.",
    forbidden: "ليس لديك صلاحية لإدارة أدوار الفريق.",
    plan_limit: "وصلت هذه الخطة إلى حد أدوار الفريق.",
    no_access: "ليس لديك صلاحية لفتح هذه الصفحة.",
    invalid: "تحقق من اسم الدور والصلاحيات.",
    not_found: "الدور غير موجود.",
    name_taken: "يوجد دور بهذا الاسم مسبقاً.",
    name_required: "اسم الدور مطلوب.",
  },
};

export const teamCopyFr: TeamCopy = {
  title: "Rôles d’équipe",
  description: "Créez des rôles et choisissez ce que chaque rôle peut consulter, créer, modifier ou supprimer dans le tableau de bord.",
  roles: "Rôles",
  addRole: "Ajouter un rôle",
  editRole: "Modifier le rôle",
  deleteRole: "Supprimer le rôle",
  deleteRoleTitle: "Supprimer ce rôle ?",
  deleteRoleBody: "Le personnel lié à ce rôle perdra ses autorisations jusqu’à ce que vous attribuiez un autre rôle.",
  deleting: "Suppression…",
  name: "Nom du rôle",
  namePlaceholder: "ex. Admin, Caissier",
  roleDescription: "Description",
  descriptionPlaceholder: "Courte description facultative",
  roleIcon: "Icône du rôle",
  roleIcons: {
    shield: "Admin",
    clipboard: "Gérant",
    wallet: "Caissier",
    palette: "Designer",
    chef: "Cuisine",
    utensils: "Serveur",
    bell: "Accueil",
    bike: "Livraison",
    calculator: "Comptable",
    megaphone: "Marketing",
    sparkles: "Entretien",
    wrench: "Maintenance",
    calendar: "Réservations",
    package: "Stocks",
    headset: "Support",
    users: "Personnel",
  },
  permissions: "Autorisations",
  permissionsHint: "Cochez ce que ce rôle peut faire pour chaque fonctionnalité.",
  feature: "Fonctionnalité",
  actionView: "Consulter",
  actionCreate: "Créer",
  actionEdit: "Modifier",
  actionDelete: "Supprimer",
  selectAll: "Tout sélectionner",
  clearAll: "Tout effacer",
  save: "Enregistrer le rôle",
  saving: "Enregistrement…",
  creating: "Création…",
  cancel: "Annuler",
  emptyTitle: "Aucun rôle pour le moment",
  emptyDescription: "Créez un rôle, définissez les autorisations, puis attribuez-le aux comptes du personnel depuis les RH.",
  staffCount: "Personnel avec ce rôle",
  assignRole: "Rôle d’équipe",
  noRole: "Aucun rôle",
  welcomeTitle: "Bienvenue",
  welcomeBody: "Vous n’avez pas accès au tableau de bord principal. Utilisez les liens ci-dessous ou la barre latérale pour ouvrir les outils disponibles pour votre rôle.",
  welcomeEmpty: "Aucun outil n’est encore attribué à votre rôle. Demandez à votre responsable de mettre à jour vos autorisations.",
  noAccess: "Vous n’avez pas l’autorisation d’ouvrir cette page.",
  features: featureFr,
  messages: {
    created: "Rôle créé.",
    updated: "Rôle mis à jour.",
    deleted: "Rôle supprimé.",
    assigned: "Rôle du personnel mis à jour.",
    forbidden: "Vous n’avez pas l’autorisation de gérer les rôles d’équipe.",
    plan_limit: "Cette offre a atteint sa limite de rôles d’équipe.",
    no_access: "Vous n’avez pas l’autorisation d’ouvrir cette page.",
    invalid: "Vérifiez le nom du rôle et les autorisations.",
    not_found: "Rôle introuvable.",
    name_taken: "Un rôle portant ce nom existe déjà.",
    name_required: "Le nom du rôle est obligatoire.",
  },
};
