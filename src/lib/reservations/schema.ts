export const reservationStatuses = ["pending", "confirmed", "cancelled", "completed"] as const;
export type ReservationStatus = (typeof reservationStatuses)[number];

export const reservationMessageCodes = [
  "auth_required",
  "forbidden",
  "not_found",
  "reservation_disabled",
  "table_unavailable",
  "no_tables",
  "duration_invalid",
  "invalid",
  "save_failed",
  "saved",
] as const;
export type ReservationMessageCode = (typeof reservationMessageCodes)[number];

export type PlaceReservationInput = {
  businessId: string;
  slug: string;
  tableId: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  reservedAt: string;
  durationMinutes: number;
  customerNote: string | null;
};

export type PublicReservationArea = {
  id: string;
  name: string;
  sortOrder: number;
};

export type PublicReservationTable = {
  id: string;
  label: string;
  seats: number;
  shape: string;
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotationDeg: number;
  reservationEnabled: boolean;
  areaId: string;
  areaName: string;
  areaSortOrder: number;
};

export type PublicReservationFloorElement = {
  id: string;
  elementType: string;
  label: string | null;
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotationDeg: number;
  sortOrder: number;
  areaId: string;
};

export const reservationDurationStepMinutes = 30;

export function reservationDurationOptions(maxMinutes: number): number[] {
  const capped = Math.min(480, Math.max(30, Math.floor(maxMinutes)));
  const options: number[] = [];
  for (let minutes = reservationDurationStepMinutes; minutes <= capped; minutes += reservationDurationStepMinutes) {
    options.push(minutes);
  }
  return options.length > 0 ? options : [reservationDurationStepMinutes];
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function parseReservationStatus(value: unknown): ReservationStatus | null {
  return typeof value === "string" && (reservationStatuses as readonly string[]).includes(value)
    ? (value as ReservationStatus)
    : null;
}

export function makeReservationPublicCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)]!;
  }
  return code;
}

export function parsePlaceReservationPayload(
  raw: unknown,
): { ok: true; data: PlaceReservationInput } | { ok: false; message: ReservationMessageCode } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "invalid" };
  }
  const source = raw as Record<string, unknown>;
  const businessId = text(source.businessId);
  const slug = text(source.slug).toLowerCase();
  const tableId = text(source.tableId);
  const guestName = text(source.guestName);
  const guestPhone = text(source.guestPhone);
  const note = text(source.customerNote);
  const partySize = typeof source.partySize === "number" ? source.partySize : Number(source.partySize);
  const durationMinutes =
    typeof source.durationMinutes === "number" ? source.durationMinutes : Number(source.durationMinutes);
  const reservedAtRaw = text(source.reservedAt);
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuid.test(businessId)) {
    return { ok: false, message: "not_found" };
  }
  if (!uuid.test(tableId)) {
    return { ok: false, message: "table_unavailable" };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
    return { ok: false, message: "not_found" };
  }
  if (guestName.length < 1 || guestName.length > 120) {
    return { ok: false, message: "invalid" };
  }
  if (guestPhone.length < 6 || guestPhone.length > 40) {
    return { ok: false, message: "invalid" };
  }
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > 30) {
    return { ok: false, message: "invalid" };
  }
  if (
    !Number.isInteger(durationMinutes)
    || durationMinutes < 30
    || durationMinutes > 480
    || durationMinutes % reservationDurationStepMinutes !== 0
  ) {
    return { ok: false, message: "duration_invalid" };
  }
  const reservedAt = new Date(reservedAtRaw);
  if (Number.isNaN(reservedAt.getTime())) {
    return { ok: false, message: "invalid" };
  }
  const soonest = Date.now() - 60_000;
  if (reservedAt.getTime() < soonest) {
    return { ok: false, message: "invalid" };
  }
  if (note.length > 500) {
    return { ok: false, message: "invalid" };
  }

  return {
    ok: true,
    data: {
      businessId,
      slug,
      tableId,
      guestName: guestName.slice(0, 120),
      guestPhone: guestPhone.slice(0, 40),
      partySize,
      reservedAt: reservedAt.toISOString(),
      durationMinutes,
      customerNote: note.length > 0 ? note : null,
    },
  };
}
