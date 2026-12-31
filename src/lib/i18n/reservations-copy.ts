import type { ReservationMessageCode, ReservationStatus } from "@/lib/reservations/schema";

export type ReservationsCopy = {
  title: string;
  myReservations: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyBookCta: string;
  noMatchTitle: string;
  noMatchDescription: string;
  guest: string;
  phone: string;
  partySize: string;
  when: string;
  note: string;
  table: string;
  status: Record<ReservationStatus, string>;
  confirm: string;
  complete: string;
  cancel: string;
  code: string;
  openReservation: string;
  detailsTitle: string;
  createdAt: string;
  noTable: string;
  close: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchSubmit: string;
  clearSearch: string;
  showingReservations: string;
  pageOf: string;
  previousPage: string;
  nextPage: string;
  statTotal: string;
  statPending: string;
  statConfirmed: string;
  statToday: string;
  settingsTitle: string;
  settingsDescription: string;
  enableReservation: string;
  enableReservationHint: string;
  reservationMaxDuration: string;
  reservationMaxDurationHint: string;
  saveSettings: string;
  formTitle: string;
  formSubtitle: string;
  nameLabel: string;
  phoneLabel: string;
  partyLabel: string;
  dateLabel: string;
  timeLabel: string;
  durationLabel: string;
  durationOption: string;
  durationShort: string;
  tableLabel: string;
  tableHint: string;
  tableSeats: string;
  tableOccupied: string;
  tableTooSmall: string;
  tableNotBookable: string;
  areaLabel: string;
  pickDateTimeFirst: string;
  loadingFloor: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  noFittingTables: string;
  noteLabel: string;
  notePlaceholder: string;
  submit: string;
  submitting: string;
  successTitle: string;
  successBody: string;
  backToMenu: string;
  bookAgain: string;
  messages: Record<ReservationMessageCode, string>;
};

const statusesEn: Record<ReservationStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
};

const statusesAr: Record<ReservationStatus, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  cancelled: "ملغي",
  completed: "مكتمل",
};

const statusesFr: Record<ReservationStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  cancelled: "Annulée",
  completed: "Terminée",
};

export const reservationsCopyEn: ReservationsCopy = {
  title: "Reservations",
  myReservations: "My reservations",
  emptyTitle: "No reservations yet",
  emptyDescription: "Table bookings from your public menu will appear here.",
  emptyBookCta: "Book a table",
  noMatchTitle: "No matching reservations",
  noMatchDescription: "Try another reservation code.",
  guest: "Guest",
  phone: "Phone",
  partySize: "Guests",
  when: "When",
  note: "Note",
  table: "Table",
  status: statusesEn,
  confirm: "Confirm",
  complete: "Mark completed",
  cancel: "Cancel",
  code: "Code",
  openReservation: "View",
  detailsTitle: "Reservation details",
  createdAt: "Booked on",
  noTable: "No table assigned",
  close: "Close",
  searchLabel: "Search by code",
  searchPlaceholder: "e.g. AB12CD",
  searchSubmit: "Search",
  clearSearch: "Clear",
  showingReservations: "Showing {from}–{to} of {total}",
  pageOf: "Page {page} of {total}",
  previousPage: "Previous",
  nextPage: "Next",
  statTotal: "Total",
  statPending: "Pending",
  statConfirmed: "Confirmed",
  statToday: "Today",
  settingsTitle: "Reservation settings",
  settingsDescription: "Control public table booking and the longest stay customers can choose.",
  enableReservation: "Allow table reservation",
  enableReservationHint: "Let customers book a table from the public menu.",
  reservationMaxDuration: "Max reservation duration",
  reservationMaxDurationHint: "Longest stay a customer can select when booking.",
  saveSettings: "Save settings",
  formTitle: "Reserve a table",
  formSubtitle: "Choose a table, pick a time, and we will hold it for you.",
  nameLabel: "Full name",
  phoneLabel: "Phone number",
  partyLabel: "Party size",
  dateLabel: "Date",
  timeLabel: "Time",
  durationLabel: "How long will you stay?",
  durationOption: "{hours} h {minutes} min",
  durationShort: "{minutes} min",
  tableLabel: "Choose a table",
  tableHint: "Pick an available table on the floor plan after setting date and time.",
  tableSeats: "{count} seats",
  tableOccupied: "Occupied",
  tableTooSmall: "Too small",
  tableNotBookable: "Not bookable",
  areaLabel: "Area",
  pickDateTimeFirst: "Choose date and time to see the floor plan.",
  loadingFloor: "Checking availability…",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomReset: "Reset zoom",
  noFittingTables: "No tables fit this party size. Try fewer guests.",
  noteLabel: "Note (optional)",
  notePlaceholder: "Occasion, preference, allergy…",
  submit: "Book table",
  submitting: "Booking…",
  successTitle: "Reservation sent",
  successBody: "Your reservation code is {code}. The restaurant will confirm soon.",
  backToMenu: "Back to menu",
  bookAgain: "Book again",
  messages: {
    auth_required: "Sign in to reserve a table.",
    forbidden: "You cannot manage these reservations.",
    not_found: "Restaurant not found.",
    reservation_disabled: "Table reservation is currently unavailable.",
    plan_limit: "This plan has reached its monthly reservation limit.",
    table_unavailable: "That table is unavailable for this time. Pick another.",
    no_tables: "This restaurant has no bookable tables yet.",
    duration_invalid: "Choose a valid stay duration within the restaurant limit.",
    invalid: "Check the reservation details and try again.",
    save_failed: "Could not save. Try again.",
    saved: "Reservation updated.",
  },
};

export const reservationsCopyAr: ReservationsCopy = {
  title: "الحجوزات",
  myReservations: "حجوزاتي",
  emptyTitle: "لا توجد حجوزات بعد",
  emptyDescription: "حجوزات الطاولات من المنيو العام ستظهر هنا.",
  emptyBookCta: "احجز طاولة",
  noMatchTitle: "لا توجد حجوزات مطابقة",
  noMatchDescription: "جرّب رمز حجز آخر.",
  guest: "الضيف",
  phone: "الهاتف",
  partySize: "عدد الضيوف",
  when: "الموعد",
  note: "ملاحظة",
  table: "الطاولة",
  status: statusesAr,
  confirm: "تأكيد",
  complete: "تم الحضور",
  cancel: "إلغاء",
  code: "الرمز",
  openReservation: "عرض",
  detailsTitle: "تفاصيل الحجز",
  createdAt: "تاريخ الطلب",
  noTable: "لم تُحدد طاولة",
  close: "إغلاق",
  searchLabel: "بحث برمز الحجز",
  searchPlaceholder: "مثال AB12CD",
  searchSubmit: "بحث",
  clearSearch: "مسح",
  showingReservations: "عرض {from}–{to} من {total}",
  pageOf: "صفحة {page} من {total}",
  previousPage: "السابق",
  nextPage: "التالي",
  statTotal: "الإجمالي",
  statPending: "قيد الانتظار",
  statConfirmed: "مؤكد",
  statToday: "اليوم",
  settingsTitle: "إعدادات الحجوزات",
  settingsDescription: "تحكم بحجز الطاولات من المنيو العام وأقصى مدة يمكن للزبون اختيارها.",
  enableReservation: "السماح بحجز طاولة",
  enableReservationHint: "إتاحة حجز الطاولة من المنيو العام.",
  reservationMaxDuration: "أقصى مدة للحجز",
  reservationMaxDurationHint: "أطول مدة يمكن للزبون اختيارها عند الحجز.",
  saveSettings: "حفظ الإعدادات",
  formTitle: "حجز طاولة",
  formSubtitle: "اختر الطاولة والموعد وسنحجزها لك.",
  nameLabel: "الاسم الكامل",
  phoneLabel: "رقم الهاتف",
  partyLabel: "عدد الأشخاص",
  dateLabel: "التاريخ",
  timeLabel: "الوقت",
  durationLabel: "كم ستبقى؟",
  durationOption: "{hours} س {minutes} د",
  durationShort: "{minutes} د",
  tableLabel: "اختر الطاولة",
  tableHint: "بعد اختيار التاريخ والوقت، اختر طاولة متاحة من مخطط المطعم.",
  tableSeats: "{count} مقاعد",
  tableOccupied: "محجوزة",
  tableTooSmall: "صغيرة",
  tableNotBookable: "غير قابلة للحجز",
  areaLabel: "المنطقة",
  pickDateTimeFirst: "اختر التاريخ والوقت لعرض مخطط الطاولات.",
  loadingFloor: "جارٍ التحقق من التوفر…",
  zoomIn: "تكبير",
  zoomOut: "تصغير",
  zoomReset: "إعادة الحجم",
  noFittingTables: "لا توجد طاولة تناسب هذا العدد. جرّب عدداً أقل.",
  noteLabel: "ملاحظة (اختياري)",
  notePlaceholder: "مناسبة، تفضيل، حساسية…",
  submit: "تأكيد الحجز",
  submitting: "جارٍ الحجز…",
  successTitle: "تم إرسال الحجز",
  successBody: "رمز حجزك هو {code}. سيتواصل المطعم قريباً للتأكيد.",
  backToMenu: "العودة للمنيو",
  bookAgain: "احجز مجدداً",
  messages: {
    auth_required: "سجّل الدخول لحجز طاولة.",
    forbidden: "لا يمكنك إدارة هذه الحجوزات.",
    not_found: "المطعم غير موجود.",
    reservation_disabled: "حجز الطاولة غير متاح حالياً.",
    plan_limit: "وصلت هذه الخطة إلى حد الحجوزات الشهري.",
    table_unavailable: "هذه الطاولة غير متاحة لهذا الوقت. اختر أخرى.",
    no_tables: "لا توجد طاولات قابلة للحجز في هذا المطعم بعد.",
    duration_invalid: "اختر مدة إقامة ضمن الحد الذي حدده المطعم.",
    invalid: "تحقق من بيانات الحجز وحاول مرة أخرى.",
    save_failed: "تعذر الحفظ. حاول مرة أخرى.",
    saved: "تم تحديث الحجز.",
  },
};

export const reservationsCopyFr: ReservationsCopy = {
  title: "Réservations",
  myReservations: "Mes réservations",
  emptyTitle: "Aucune réservation pour le moment",
  emptyDescription: "Les réservations de tables depuis votre menu public apparaîtront ici.",
  emptyBookCta: "Réserver une table",
  noMatchTitle: "Aucune réservation correspondante",
  noMatchDescription: "Essayez un autre code de réservation.",
  guest: "Client",
  phone: "Téléphone",
  partySize: "Convives",
  when: "Quand",
  note: "Note",
  table: "Table",
  status: statusesFr,
  confirm: "Confirmer",
  complete: "Marquer comme terminée",
  cancel: "Annuler",
  code: "Code",
  openReservation: "Voir",
  detailsTitle: "Détails de la réservation",
  createdAt: "Réservée le",
  noTable: "Aucune table attribuée",
  close: "Fermer",
  searchLabel: "Rechercher par code",
  searchPlaceholder: "ex. AB12CD",
  searchSubmit: "Rechercher",
  clearSearch: "Effacer",
  showingReservations: "Affichage de {from}–{to} sur {total}",
  pageOf: "Page {page} sur {total}",
  previousPage: "Précédent",
  nextPage: "Suivant",
  statTotal: "Total",
  statPending: "En attente",
  statConfirmed: "Confirmées",
  statToday: "Aujourd’hui",
  settingsTitle: "Paramètres de réservation",
  settingsDescription: "Contrôlez la réservation publique de tables et la durée maximale que les clients peuvent choisir.",
  enableReservation: "Autoriser la réservation de table",
  enableReservationHint: "Permettre aux clients de réserver une table depuis le menu public.",
  reservationMaxDuration: "Durée maximale de réservation",
  reservationMaxDurationHint: "Durée maximale qu’un client peut sélectionner lors de la réservation.",
  saveSettings: "Enregistrer les paramètres",
  formTitle: "Réserver une table",
  formSubtitle: "Choisissez une table, un horaire, et nous la garderons pour vous.",
  nameLabel: "Nom complet",
  phoneLabel: "Numéro de téléphone",
  partyLabel: "Nombre de convives",
  dateLabel: "Date",
  timeLabel: "Heure",
  durationLabel: "Combien de temps resterez-vous ?",
  durationOption: "{hours} h {minutes} min",
  durationShort: "{minutes} min",
  tableLabel: "Choisir une table",
  tableHint: "Choisissez une table disponible sur le plan de salle après avoir défini la date et l’heure.",
  tableSeats: "{count} places",
  tableOccupied: "Occupée",
  tableTooSmall: "Trop petite",
  tableNotBookable: "Non réservable",
  areaLabel: "Zone",
  pickDateTimeFirst: "Choisissez la date et l’heure pour voir le plan de salle.",
  loadingFloor: "Vérification des disponibilités…",
  zoomIn: "Zoom avant",
  zoomOut: "Zoom arrière",
  zoomReset: "Réinitialiser le zoom",
  noFittingTables: "Aucune table ne convient à ce nombre de convives. Essayez avec moins de personnes.",
  noteLabel: "Note (facultatif)",
  notePlaceholder: "Occasion, préférence, allergie…",
  submit: "Réserver la table",
  submitting: "Réservation…",
  successTitle: "Réservation envoyée",
  successBody: "Votre code de réservation est {code}. Le restaurant confirmera bientôt.",
  backToMenu: "Retour au menu",
  bookAgain: "Réserver à nouveau",
  messages: {
    auth_required: "Connectez-vous pour réserver une table.",
    forbidden: "Vous ne pouvez pas gérer ces réservations.",
    not_found: "Restaurant introuvable.",
    reservation_disabled: "La réservation de table n’est pas disponible pour le moment.",
    plan_limit: "Cette offre a atteint sa limite mensuelle de réservations.",
    table_unavailable: "Cette table n’est pas disponible à cet horaire. Choisissez-en une autre.",
    no_tables: "Ce restaurant n’a pas encore de tables réservables.",
    duration_invalid: "Choisissez une durée de séjour valide dans la limite du restaurant.",
    invalid: "Vérifiez les détails de la réservation et réessayez.",
    save_failed: "Impossible d’enregistrer. Réessayez.",
    saved: "Réservation mise à jour.",
  },
};
