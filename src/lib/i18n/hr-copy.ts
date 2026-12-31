import type { HrMessageCode } from "@/lib/hr/schema";

export type HrCopy = {
  title: string;
  description: string;
  overview: string;
  employees: string;
  attendance: string;
  leaves: string;
  payroll: string;
  viewMenu: string;
  viewAbsences: string;
  viewLeave: string;
  viewPayroll: string;
  addEmployee: string;
  editEmployee: string;
  save: string;
  saving: string;
  saved: string;
  cancel: string;
  delete: string;
  deleting: string;
  deleteTitle: string;
  deleteDescription: string;
  searchPlaceholder: string;
  emptyEmployees: string;
  emptyEmployeesBody: string;
  emptyLeaves: string;
  emptyAttendance: string;
  absenceHint: string;
  recordAbsence: string;
  absenceDate: string;
  absenceEndDate: string;
  absenceKind: string;
  removeAbsence: string;
  emptyPayroll: string;
  emptyAdjustments: string;
  activeEmployees: string;
  onLeaveToday: string;
  pendingLeaves: string;
  monthPayroll: string;
  yourTeam: string;
  employeeCode: string;
  fullName: string;
  fullNameAr: string;
  fullNameFr: string;
  phone: string;
  email: string;
  nationalId: string;
  jobTitle: string;
  department: string;
  employmentType: string;
  status: string;
  hireDate: string;
  endDate: string;
  salary: string;
  salaryPeriod: string;
  annualLeaveDays: string;
  remainingLeave: string;
  bankName: string;
  bankAccount: string;
  emergencyName: string;
  emergencyPhone: string;
  address: string;
  notes: string;
  personalInfo: string;
  jobInfo: string;
  payInfo: string;
  bankInfo: string;
  departments: Record<string, string>;
  employmentTypes: Record<string, string>;
  statuses: Record<string, string>;
  salaryPeriods: Record<string, string>;
  leaveTypes: Record<string, string>;
  leaveStatuses: Record<string, string>;
  attendanceStatuses: Record<string, string>;
  adjustmentKinds: Record<string, string>;
  payslipStatuses: Record<string, string>;
  requestLeave: string;
  leaveType: string;
  startDate: string;
  endDateLeave: string;
  days: string;
  reason: string;
  approve: string;
  reject: string;
  cancelLeave: string;
  reviewNote: string;
  employee: string;
  workDate: string;
  addAdjustment: string;
  kind: string;
  amount: string;
  effectiveMonth: string;
  adjustments: string;
  generatePayroll: string;
  generating: string;
  markPaid: string;
  markAllPaid: string;
  periodMonth: string;
  baseSalary: string;
  allowances: string;
  bonuses: string;
  overtime: string;
  deductions: string;
  advances: string;
  unpaidLeave: string;
  netPay: string;
  view: string;
  actions: string;
  allStatuses: string;
  filter: string;
  createAccount: string;
  manageAccount: string;
  accountTitle: string;
  accountDescription: string;
  accountReady: string;
  loginUsername: string;
  loginUsernameHint: string;
  loginPassword: string;
  confirmPassword: string;
  passwordHint: string;
  createAccountSubmit: string;
  creatingAccount: string;
  resetPassword: string;
  resettingPassword: string;
  removeAccount: string;
  removingAccount: string;
  removeAccountTitle: string;
  removeAccountBody: string;
  hasAccount: string;
  noAccount: string;
  messages: Record<HrMessageCode, string>;
};

export const hrCopyEn: HrCopy = {
  title: "Human resources",
  description: "Manage staff records, salaries, absences, leave, deductions, and monthly payroll.",
  overview: "Overview",
  employees: "Employees",
  attendance: "Absences",
  leaves: "Leave",
  payroll: "Payroll",
  viewMenu: "View",
  viewAbsences: "View absences",
  viewLeave: "View leave",
  viewPayroll: "View payroll",
  addEmployee: "Add employee",
  editEmployee: "Edit employee",
  save: "Save",
  saving: "Saving…",
  saved: "Saved",
  cancel: "Cancel",
  delete: "Delete",
  deleting: "Deleting…",
  deleteTitle: "Delete this employee?",
  deleteDescription: "This removes the employee and their absences, leave, adjustments, and payslips.",
  searchPlaceholder: "Search by name, job, or code",
  emptyEmployees: "No employees yet",
  emptyEmployeesBody: "Add your first team member with their job, salary, and contact details.",
  emptyLeaves: "No leave requests yet.",
  emptyAttendance: "No absences recorded for this month.",
  absenceHint: "Staff are treated as present unless an absence is recorded.",
  recordAbsence: "Record absence",
  absenceDate: "Absence date",
  absenceEndDate: "Until",
  absenceKind: "Duration",
  removeAbsence: "Remove",
  emptyPayroll: "Generate payroll for this month after employees and adjustments are ready.",
  emptyAdjustments: "No salary adjustments for this month.",
  activeEmployees: "Active staff",
  onLeaveToday: "On leave today",
  pendingLeaves: "Pending leave",
  monthPayroll: "This month payroll",
  yourTeam: "Your team",
  employeeCode: "Employee code",
  fullName: "Full name",
  fullNameAr: "Arabic name",
  fullNameFr: "French name",
  phone: "Phone",
  email: "Email",
  nationalId: "National ID",
  jobTitle: "Job title",
  department: "Department",
  employmentType: "Employment type",
  status: "Status",
  hireDate: "Hire date",
  endDate: "End date",
  salary: "Salary",
  salaryPeriod: "Pay period",
  annualLeaveDays: "Annual leave days",
  remainingLeave: "Annual leave left",
  bankName: "Bank name",
  bankAccount: "Account / IBAN",
  emergencyName: "Emergency contact",
  emergencyPhone: "Emergency phone",
  address: "Address",
  notes: "Notes",
  personalInfo: "Personal details",
  jobInfo: "Job details",
  payInfo: "Pay and leave",
  bankInfo: "Bank and emergency",
  departments: {
    management: "Management",
    kitchen: "Kitchen",
    service: "Service",
    cashier: "Cashier",
    delivery: "Delivery",
    cleaning: "Cleaning",
    other: "Other",
  },
  employmentTypes: {
    full_time: "Full time",
    part_time: "Part time",
    contract: "Contract",
    daily: "Daily",
  },
  statuses: {
    active: "Active",
    on_leave: "On leave",
    suspended: "Suspended",
    terminated: "Terminated",
  },
  salaryPeriods: {
    monthly: "Monthly",
    daily: "Daily",
    hourly: "Hourly",
  },
  leaveTypes: {
    annual: "Annual",
    sick: "Sick",
    unpaid: "Unpaid",
    emergency: "Emergency",
    maternity: "Maternity",
    other: "Other",
  },
  leaveStatuses: {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    cancelled: "Cancelled",
  },
  attendanceStatuses: {
    present: "Present",
    absent: "Absent",
    late: "Late",
    half_day: "Half day",
    leave: "Leave",
    holiday: "Holiday",
  },
  adjustmentKinds: {
    deduction: "Deduction",
    bonus: "Bonus",
    advance: "Advance",
    allowance: "Allowance",
    overtime: "Overtime",
  },
  payslipStatuses: {
    draft: "Draft",
    paid: "Paid",
  },
  requestLeave: "Request leave",
  leaveType: "Leave type",
  startDate: "Start date",
  endDateLeave: "End date",
  days: "Days",
  reason: "Reason",
  approve: "Approve",
  reject: "Reject",
  cancelLeave: "Cancel",
  reviewNote: "Review note",
  employee: "Employee",
  workDate: "Work date",
  addAdjustment: "Add adjustment",
  kind: "Type",
  amount: "Amount",
  effectiveMonth: "Month",
  adjustments: "Salary adjustments",
  generatePayroll: "Generate payroll",
  generating: "Generating…",
  markPaid: "Mark paid",
  markAllPaid: "Mark all paid",
  periodMonth: "Month",
  baseSalary: "Base",
  allowances: "Allowances",
  bonuses: "Bonuses",
  overtime: "Overtime",
  deductions: "Deductions",
  advances: "Advances",
  unpaidLeave: "Unpaid leave",
  netPay: "Net pay",
  view: "Open",
  actions: "Actions",
  allStatuses: "All statuses",
  filter: "Filter",
  createAccount: "Create account",
  manageAccount: "Manage account",
  accountTitle: "Staff login account",
  accountDescription: "Give this staff member a login ID and password. The account is ready immediately with no activation email.",
  accountReady: "This staff member can already sign in with their ID.",
  loginUsername: "Login ID",
  loginUsernameHint: "3–40 characters. Letters, numbers, dots, dashes, or underscores.",
  loginPassword: "Password",
  confirmPassword: "Confirm password",
  passwordHint: "At least 8 characters, with a letter and a number.",
  createAccountSubmit: "Create account",
  creatingAccount: "Creating account…",
  resetPassword: "Reset password",
  resettingPassword: "Updating password…",
  removeAccount: "Remove account",
  removingAccount: "Removing…",
  removeAccountTitle: "Remove this login account?",
  removeAccountBody: "The staff member will no longer be able to sign in. Their employee record stays.",
  hasAccount: "Has account",
  noAccount: "No account",
  messages: {
    saved: "Employee saved.",
    deleted: "Employee deleted.",
    invalid: "Check the required fields and try again.",
    forbidden: "You do not have permission to manage staff.",
    plan_limit: "This plan has reached its employee limit.",
    not_found: "That record was not found.",
    save_failed: "Could not save. Try again.",
    duplicate_code: "That employee code is already used.",
    leave_saved: "Leave request saved.",
    leave_reviewed: "Leave request updated.",
    attendance_saved: "Absence recorded.",
    attendance_deleted: "Absence removed.",
    adjustment_saved: "Adjustment added.",
    adjustment_deleted: "Adjustment removed.",
    payroll_generated: "Payroll generated.",
    payroll_paid: "Payroll marked as paid.",
    account_created: "Staff account created. They can sign in now.",
    account_updated: "Staff account updated.",
    account_removed: "Staff login account removed.",
    account_exists: "This employee already has a login account.",
    username_taken: "That login ID is already used.",
    username_invalid: "Use a valid login ID of 3–40 characters.",
    password_invalid: "Check the password rules and confirmation.",
    account_failed: "Could not manage the staff account. Try again.",
  },
};

export const hrCopyAr: HrCopy = {
  title: "الموارد البشرية",
  description: "أدِر بيانات العمال والرواتب والغيابات والإجازات والخصومات ومسير الرواتب الشهري.",
  overview: "نظرة عامة",
  employees: "العمال",
  attendance: "الغيابات",
  leaves: "الإجازات",
  payroll: "الرواتب",
  viewMenu: "عرض",
  viewAbsences: "عرض الغيابات",
  viewLeave: "عرض الإجازات",
  viewPayroll: "عرض الرواتب",
  addEmployee: "إضافة عامل",
  editEmployee: "تعديل العامل",
  save: "حفظ",
  saving: "جار الحفظ…",
  saved: "تم الحفظ",
  cancel: "إلغاء",
  delete: "حذف",
  deleting: "جار الحذف…",
  deleteTitle: "حذف هذا العامل؟",
  deleteDescription: "سيتم حذف العامل وسجلات غيابه وإجازاته وتعديلاته وكشوف راتبه.",
  searchPlaceholder: "ابحث بالاسم أو الوظيفة أو الرمز",
  emptyEmployees: "لا يوجد عمال بعد",
  emptyEmployeesBody: "أضف أول فرد في الفريق مع وظيفته وراتبه وبيانات التواصل.",
  emptyLeaves: "لا توجد طلبات إجازة بعد.",
  emptyAttendance: "لا توجد غيابات مسجلة لهذا الشهر.",
  absenceHint: "يُحتسب العامل حاضرًا ما لم يُسجَّل له غياب.",
  recordAbsence: "تسجيل غياب",
  absenceDate: "تاريخ الغياب",
  absenceEndDate: "حتى تاريخ",
  absenceKind: "المدة",
  removeAbsence: "حذف",
  emptyPayroll: "أنشئ مسير الرواتب لهذا الشهر بعد تجهيز العمال والتعديلات.",
  emptyAdjustments: "لا توجد تعديلات راتب لهذا الشهر.",
  activeEmployees: "العمال النشطون",
  onLeaveToday: "في إجازة اليوم",
  pendingLeaves: "إجازات بانتظار الموافقة",
  monthPayroll: "رواتب هذا الشهر",
  yourTeam: "فريقك",
  employeeCode: "رمز العامل",
  fullName: "الاسم الكامل",
  fullNameAr: "الاسم بالعربية",
  fullNameFr: "الاسم بالفرنسية",
  phone: "الهاتف",
  email: "البريد الإلكتروني",
  nationalId: "رقم الهوية",
  jobTitle: "المسمى الوظيفي",
  department: "القسم",
  employmentType: "نوع التوظيف",
  status: "الحالة",
  hireDate: "تاريخ التعيين",
  endDate: "تاريخ الانتهاء",
  salary: "الراتب",
  salaryPeriod: "فترة الأجر",
  annualLeaveDays: "أيام الإجازة السنوية",
  remainingLeave: "الإجازة السنوية المتبقية",
  bankName: "اسم البنك",
  bankAccount: "رقم الحساب / الآيبان",
  emergencyName: "جهة اتصال للطوارئ",
  emergencyPhone: "هاتف الطوارئ",
  address: "العنوان",
  notes: "ملاحظات",
  personalInfo: "البيانات الشخصية",
  jobInfo: "بيانات الوظيفة",
  payInfo: "الأجر والإجازة",
  bankInfo: "البنك والطوارئ",
  departments: {
    management: "الإدارة",
    kitchen: "المطبخ",
    service: "الخدمة",
    cashier: "الصندوق",
    delivery: "التوصيل",
    cleaning: "النظافة",
    other: "أخرى",
  },
  employmentTypes: {
    full_time: "دوام كامل",
    part_time: "دوام جزئي",
    contract: "عقد",
    daily: "يومي",
  },
  statuses: {
    active: "نشط",
    on_leave: "في إجازة",
    suspended: "موقوف",
    terminated: "منتهي الخدمة",
  },
  salaryPeriods: {
    monthly: "شهري",
    daily: "يومي",
    hourly: "بالساعة",
  },
  leaveTypes: {
    annual: "سنوية",
    sick: "مرضية",
    unpaid: "بدون راتب",
    emergency: "طارئة",
    maternity: "أمومة",
    other: "أخرى",
  },
  leaveStatuses: {
    pending: "قيد الانتظار",
    approved: "موافق عليها",
    rejected: "مرفوضة",
    cancelled: "ملغاة",
  },
  attendanceStatuses: {
    present: "حاضر",
    absent: "غائب",
    late: "متأخر",
    half_day: "نصف يوم",
    leave: "إجازة",
    holiday: "عطلة",
  },
  adjustmentKinds: {
    deduction: "خصم",
    bonus: "مكافأة",
    advance: "سلفة",
    allowance: "بدل",
    overtime: "عمل إضافي",
  },
  payslipStatuses: {
    draft: "مسودة",
    paid: "مدفوع",
  },
  requestLeave: "طلب إجازة",
  leaveType: "نوع الإجازة",
  startDate: "تاريخ البداية",
  endDateLeave: "تاريخ النهاية",
  days: "الأيام",
  reason: "السبب",
  approve: "موافقة",
  reject: "رفض",
  cancelLeave: "إلغاء",
  reviewNote: "ملاحظة المراجعة",
  employee: "العامل",
  workDate: "تاريخ العمل",
  addAdjustment: "إضافة تعديل",
  kind: "النوع",
  amount: "المبلغ",
  effectiveMonth: "الشهر",
  adjustments: "تعديلات الراتب",
  generatePayroll: "إنشاء مسير الرواتب",
  generating: "جار الإنشاء…",
  markPaid: "تعليم كمدفوع",
  markAllPaid: "تعليم الكل كمدفوع",
  periodMonth: "الشهر",
  baseSalary: "الأساسي",
  allowances: "البدلات",
  bonuses: "المكافآت",
  overtime: "الإضافي",
  deductions: "الخصومات",
  advances: "السلف",
  unpaidLeave: "إجازة بدون راتب",
  netPay: "صافي الراتب",
  view: "فتح",
  actions: "إجراءات",
  allStatuses: "كل الحالات",
  filter: "تصفية",
  createAccount: "إنشاء الحساب",
  manageAccount: "إدارة الحساب",
  accountTitle: "حساب دخول الموظف",
  accountDescription: "أعطِ هذا الموظف معرف دخول وكلمة مرور. الحساب يعمل مباشرة بدون رسالة تفعيل.",
  accountReady: "هذا الموظف يستطيع الدخول الآن بمعرفه.",
  loginUsername: "معرف الدخول",
  loginUsernameHint: "من 3 إلى 40 حرفًا. أحرف وأرقام ونقاط وشرطات فقط.",
  loginPassword: "كلمة المرور",
  confirmPassword: "تأكيد كلمة المرور",
  passwordHint: "8 أحرف على الأقل مع حرف ورقم.",
  createAccountSubmit: "إنشاء الحساب",
  creatingAccount: "جارٍ إنشاء الحساب…",
  resetPassword: "إعادة تعيين كلمة المرور",
  resettingPassword: "جارٍ تحديث كلمة المرور…",
  removeAccount: "إزالة الحساب",
  removingAccount: "جارٍ الإزالة…",
  removeAccountTitle: "إزالة حساب الدخول؟",
  removeAccountBody: "لن يتمكن الموظف من تسجيل الدخول. سجل الموظف يبقى كما هو.",
  hasAccount: "لديه حساب",
  noAccount: "بدون حساب",
  messages: {
    saved: "تم حفظ العامل.",
    deleted: "تم حذف العامل.",
    invalid: "تحقق من الحقول المطلوبة ثم أعد المحاولة.",
    forbidden: "ليست لديك صلاحية إدارة العمال.",
    plan_limit: "وصلت هذه الخطة إلى حد الموظفين.",
    not_found: "السجل غير موجود.",
    save_failed: "تعذر الحفظ. حاول مرة أخرى.",
    duplicate_code: "رمز العامل مستخدم مسبقًا.",
    leave_saved: "تم حفظ طلب الإجازة.",
    leave_reviewed: "تم تحديث طلب الإجازة.",
    attendance_saved: "تم تسجيل الغياب.",
    attendance_deleted: "تم حذف الغياب.",
    adjustment_saved: "تمت إضافة التعديل.",
    adjustment_deleted: "تم حذف التعديل.",
    payroll_generated: "تم إنشاء مسير الرواتب.",
    payroll_paid: "تم تعليم الرواتب كمدفوعة.",
    account_created: "تم إنشاء حساب الموظف. يمكنه تسجيل الدخول الآن.",
    account_updated: "تم تحديث حساب الموظف.",
    account_removed: "تم إزالة حساب دخول الموظف.",
    account_exists: "هذا الموظف لديه حساب دخول مسبقًا.",
    username_taken: "معرف الدخول مستخدم مسبقًا.",
    username_invalid: "استخدم معرف دخول صالحًا من 3 إلى 40 حرفًا.",
    password_invalid: "تحقق من قواعد كلمة المرور والتأكيد.",
    account_failed: "تعذر إدارة حساب الموظف. حاول مرة أخرى.",
  },
};

export const hrCopyFr: HrCopy = {
  title: "Ressources humaines",
  description: "Gérez les dossiers du personnel, les salaires, les absences, les congés, les retenues et la paie mensuelle.",
  overview: "Aperçu",
  employees: "Employés",
  attendance: "Absences",
  leaves: "Congés",
  payroll: "Paie",
  viewMenu: "Voir",
  viewAbsences: "Voir les absences",
  viewLeave: "Voir les congés",
  viewPayroll: "Voir la paie",
  addEmployee: "Ajouter un employé",
  editEmployee: "Modifier l'employé",
  save: "Enregistrer",
  saving: "Enregistrement…",
  saved: "Enregistré",
  cancel: "Annuler",
  delete: "Supprimer",
  deleting: "Suppression…",
  deleteTitle: "Supprimer cet employé ?",
  deleteDescription: "Cela retire l'employé ainsi que ses absences, congés, ajustements et bulletins de paie.",
  searchPlaceholder: "Rechercher par nom, poste ou code",
  emptyEmployees: "Aucun employé pour le moment",
  emptyEmployeesBody: "Ajoutez votre premier membre d'équipe avec son poste, son salaire et ses coordonnées.",
  emptyLeaves: "Aucune demande de congé pour le moment.",
  emptyAttendance: "Aucune absence enregistrée pour ce mois.",
  absenceHint: "Le personnel est considéré comme présent sauf si une absence est enregistrée.",
  recordAbsence: "Enregistrer une absence",
  absenceDate: "Date d'absence",
  absenceEndDate: "Jusqu'au",
  absenceKind: "Durée",
  removeAbsence: "Retirer",
  emptyPayroll: "Générez la paie de ce mois une fois les employés et les ajustements prêts.",
  emptyAdjustments: "Aucun ajustement de salaire pour ce mois.",
  activeEmployees: "Personnel actif",
  onLeaveToday: "En congé aujourd'hui",
  pendingLeaves: "Congés en attente",
  monthPayroll: "Paie de ce mois",
  yourTeam: "Votre équipe",
  employeeCode: "Code employé",
  fullName: "Nom complet",
  fullNameAr: "Nom en arabe",
  fullNameFr: "Nom en français",
  phone: "Téléphone",
  email: "E-mail",
  nationalId: "Pièce d'identité",
  jobTitle: "Intitulé du poste",
  department: "Service",
  employmentType: "Type d'emploi",
  status: "Statut",
  hireDate: "Date d'embauche",
  endDate: "Date de fin",
  salary: "Salaire",
  salaryPeriod: "Période de paie",
  annualLeaveDays: "Jours de congé annuel",
  remainingLeave: "Congé annuel restant",
  bankName: "Nom de la banque",
  bankAccount: "Compte / IBAN",
  emergencyName: "Contact d'urgence",
  emergencyPhone: "Téléphone d'urgence",
  address: "Adresse",
  notes: "Notes",
  personalInfo: "Informations personnelles",
  jobInfo: "Informations professionnelles",
  payInfo: "Paie et congés",
  bankInfo: "Banque et urgence",
  departments: {
    management: "Direction",
    kitchen: "Cuisine",
    service: "Service",
    cashier: "Caisse",
    delivery: "Livraison",
    cleaning: "Nettoyage",
    other: "Autre",
  },
  employmentTypes: {
    full_time: "Temps plein",
    part_time: "Temps partiel",
    contract: "Contrat",
    daily: "Journalier",
  },
  statuses: {
    active: "Actif",
    on_leave: "En congé",
    suspended: "Suspendu",
    terminated: "Licencié",
  },
  salaryPeriods: {
    monthly: "Mensuel",
    daily: "Journalier",
    hourly: "Horaire",
  },
  leaveTypes: {
    annual: "Annuel",
    sick: "Maladie",
    unpaid: "Sans solde",
    emergency: "Urgence",
    maternity: "Maternité",
    other: "Autre",
  },
  leaveStatuses: {
    pending: "En attente",
    approved: "Approuvé",
    rejected: "Refusé",
    cancelled: "Annulé",
  },
  attendanceStatuses: {
    present: "Présent",
    absent: "Absent",
    late: "En retard",
    half_day: "Demi-journée",
    leave: "Congé",
    holiday: "Jour férié",
  },
  adjustmentKinds: {
    deduction: "Retenue",
    bonus: "Prime",
    advance: "Avance",
    allowance: "Indemnité",
    overtime: "Heures supplémentaires",
  },
  payslipStatuses: {
    draft: "Brouillon",
    paid: "Payé",
  },
  requestLeave: "Demander un congé",
  leaveType: "Type de congé",
  startDate: "Date de début",
  endDateLeave: "Date de fin",
  days: "Jours",
  reason: "Motif",
  approve: "Approuver",
  reject: "Refuser",
  cancelLeave: "Annuler",
  reviewNote: "Note de revue",
  employee: "Employé",
  workDate: "Date de travail",
  addAdjustment: "Ajouter un ajustement",
  kind: "Type",
  amount: "Montant",
  effectiveMonth: "Mois",
  adjustments: "Ajustements de salaire",
  generatePayroll: "Générer la paie",
  generating: "Génération…",
  markPaid: "Marquer comme payé",
  markAllPaid: "Tout marquer comme payé",
  periodMonth: "Mois",
  baseSalary: "Base",
  allowances: "Indemnités",
  bonuses: "Primes",
  overtime: "Heures supplémentaires",
  deductions: "Retenues",
  advances: "Avances",
  unpaidLeave: "Congé sans solde",
  netPay: "Net à payer",
  view: "Ouvrir",
  actions: "Actions",
  allStatuses: "Tous les statuts",
  filter: "Filtrer",
  createAccount: "Créer un compte",
  manageAccount: "Gérer le compte",
  accountTitle: "Compte de connexion du personnel",
  accountDescription: "Donnez à ce membre du personnel un identifiant et un mot de passe. Le compte est prêt immédiatement, sans e-mail d'activation.",
  accountReady: "Ce membre du personnel peut déjà se connecter avec son identifiant.",
  loginUsername: "Identifiant",
  loginUsernameHint: "3–40 caractères. Lettres, chiffres, points, tirets ou tirets bas.",
  loginPassword: "Mot de passe",
  confirmPassword: "Confirmer le mot de passe",
  passwordHint: "Au moins 8 caractères, avec une lettre et un chiffre.",
  createAccountSubmit: "Créer le compte",
  creatingAccount: "Création du compte…",
  resetPassword: "Réinitialiser le mot de passe",
  resettingPassword: "Mise à jour du mot de passe…",
  removeAccount: "Supprimer le compte",
  removingAccount: "Suppression…",
  removeAccountTitle: "Supprimer ce compte de connexion ?",
  removeAccountBody: "Le membre du personnel ne pourra plus se connecter. Son dossier d'employé est conservé.",
  hasAccount: "A un compte",
  noAccount: "Pas de compte",
  messages: {
    saved: "Employé enregistré.",
    deleted: "Employé supprimé.",
    invalid: "Vérifiez les champs obligatoires et réessayez.",
    forbidden: "Vous n'avez pas l'autorisation de gérer le personnel.",
    plan_limit: "Cette formule a atteint sa limite d'employés.",
    not_found: "Cet enregistrement est introuvable.",
    save_failed: "Impossible d'enregistrer. Réessayez.",
    duplicate_code: "Ce code employé est déjà utilisé.",
    leave_saved: "Demande de congé enregistrée.",
    leave_reviewed: "Demande de congé mise à jour.",
    attendance_saved: "Absence enregistrée.",
    attendance_deleted: "Absence retirée.",
    adjustment_saved: "Ajustement ajouté.",
    adjustment_deleted: "Ajustement retiré.",
    payroll_generated: "Paie générée.",
    payroll_paid: "Paie marquée comme payée.",
    account_created: "Compte du personnel créé. Il peut se connecter maintenant.",
    account_updated: "Compte du personnel mis à jour.",
    account_removed: "Compte de connexion du personnel supprimé.",
    account_exists: "Cet employé a déjà un compte de connexion.",
    username_taken: "Cet identifiant est déjà utilisé.",
    username_invalid: "Utilisez un identifiant valide de 3–40 caractères.",
    password_invalid: "Vérifiez les règles du mot de passe et la confirmation.",
    account_failed: "Impossible de gérer le compte du personnel. Réessayez.",
  },
};

export const hrSuccessNotices = new Set<HrMessageCode>([
  "saved",
  "deleted",
  "leave_saved",
  "leave_reviewed",
  "attendance_saved",
  "attendance_deleted",
  "adjustment_saved",
  "adjustment_deleted",
  "payroll_generated",
  "payroll_paid",
  "account_created",
  "account_updated",
  "account_removed",
]);
