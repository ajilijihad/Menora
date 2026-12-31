import type { NotificationKind } from "@/lib/notifications/schema";

export type NotificationsCopy = {
  title: string;
  description: string;
  empty: string;
  markAllRead: string;
  markRead: string;
  loading: string;
  open: string;
  viewAll: string;
  kinds: Record<NotificationKind, string>;
  newCustomerBody: string;
  newOrderBody: string;
  newReservationBody: string;
};

export const notificationsCopyEn: NotificationsCopy = {
  title: "Notifications",
  description: "Orders, reservations, and new customers for this business.",
  empty: "No notifications yet.",
  markAllRead: "Mark all as read",
  markRead: "Mark as read",
  loading: "Loading…",
  open: "Open",
  viewAll: "All notifications",
  kinds: {
    new_customer: "New customer",
    new_order: "New order",
    new_reservation: "New reservation",
  },
  newCustomerBody: "{name} placed their first booking with you.",
  newOrderBody: "Order {code} from {name}.",
  newReservationBody: "Reservation {code} for {name} · table {table}.",
};

export const notificationsCopyAr: NotificationsCopy = {
  title: "الإشعارات",
  description: "الطلبات والحجوزات والعملاء الجدد لهذا العمل.",
  empty: "لا توجد إشعارات بعد.",
  markAllRead: "وضع الكل كمقروء",
  markRead: "وضع كمقروء",
  loading: "جارٍ التحميل…",
  open: "فتح",
  viewAll: "كل الإشعارات",
  kinds: {
    new_customer: "عميل جديد",
    new_order: "طلب جديد",
    new_reservation: "حجز جديد",
  },
  newCustomerBody: "{name} أتم أول طلب/حجز لديك.",
  newOrderBody: "طلب {code} من {name}.",
  newReservationBody: "حجز {code} لـ {name} · طاولة {table}.",
};

export const notificationsCopyFr: NotificationsCopy = {
  title: "Notifications",
  description: "Commandes, réservations et nouveaux clients pour cet établissement.",
  empty: "Aucune notification pour le moment.",
  markAllRead: "Tout marquer comme lu",
  markRead: "Marquer comme lu",
  loading: "Chargement…",
  open: "Ouvrir",
  viewAll: "Toutes les notifications",
  kinds: {
    new_customer: "Nouveau client",
    new_order: "Nouvelle commande",
    new_reservation: "Nouvelle réservation",
  },
  newCustomerBody: "{name} a effectué sa première réservation chez vous.",
  newOrderBody: "Commande {code} de {name}.",
  newReservationBody: "Réservation {code} pour {name} · table {table}.",
};
