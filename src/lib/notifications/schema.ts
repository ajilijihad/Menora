export const notificationKinds = ["new_customer", "new_order", "new_reservation"] as const;
export type NotificationKind = (typeof notificationKinds)[number];

export type BusinessNotificationRecord = {
  id: string;
  businessId: string;
  kind: NotificationKind;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  read: boolean;
};
