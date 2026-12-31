export type CustomersCopy = {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  searchPlaceholder: string;
  name: string;
  email: string;
  phone: string;
  orders: string;
  reservations: string;
  lastActivity: string;
  firstSeen: string;
  showing: string;
};

export const customersCopyEn: CustomersCopy = {
  title: "Customers",
  description: "People who ordered or reserved from your public menu.",
  emptyTitle: "No customers yet",
  emptyDescription: "Customers appear here after their first order or reservation.",
  searchPlaceholder: "Search by name, email, or phone…",
  name: "Name",
  email: "Email",
  phone: "Phone",
  orders: "Orders",
  reservations: "Reservations",
  lastActivity: "Last activity",
  firstSeen: "First seen",
  showing: "{count} customers",
};

export const customersCopyAr: CustomersCopy = {
  title: "العملاء",
  description: "الأشخاص الذين طلبوا أو حجزوا من المنيو العام.",
  emptyTitle: "لا يوجد عملاء بعد",
  emptyDescription: "يظهر العملاء هنا بعد أول طلب أو حجز.",
  searchPlaceholder: "ابحث بالاسم أو البريد أو الهاتف…",
  name: "الاسم",
  email: "البريد",
  phone: "الهاتف",
  orders: "الطلبات",
  reservations: "الحجوزات",
  lastActivity: "آخر نشاط",
  firstSeen: "أول ظهور",
  showing: "{count} عميل",
};

export const customersCopyFr: CustomersCopy = {
  title: "Clients",
  description: "Personnes qui ont commandé ou réservé depuis votre menu public.",
  emptyTitle: "Aucun client pour le moment",
  emptyDescription: "Les clients apparaissent ici après leur première commande ou réservation.",
  searchPlaceholder: "Rechercher par nom, e-mail ou téléphone…",
  name: "Nom",
  email: "E-mail",
  phone: "Téléphone",
  orders: "Commandes",
  reservations: "Réservations",
  lastActivity: "Dernière activité",
  firstSeen: "Première visite",
  showing: "{count} clients",
};
