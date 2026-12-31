const phonePattern = /^\+?[0-9][0-9 ()-]{6,31}$/;

export function isWhatsAppPhone(value: string | null | undefined): value is string {
  return Boolean(value && phonePattern.test(value.trim()));
}

/** Digits only, with a country code, for a wa.me link. */
export function whatsappDigits(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) digits = `966${digits.slice(1)}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function snapshotRecord(snapshot: unknown): { label: string; line1: string; notes: string } | null {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) return null;
  const record = snapshot as { label?: unknown; line1?: unknown; notes?: unknown };
  return {
    label: typeof record.label === "string" ? record.label.trim() : "",
    line1: typeof record.line1 === "string" ? record.line1.trim() : "",
    notes: typeof record.notes === "string" ? record.notes.trim() : "",
  };
}

export function deliveryAddressLine(snapshot: unknown): string | null {
  const record = snapshotRecord(snapshot);
  if (!record) return null;
  const heading = record.label && record.label !== "POS" ? record.label : "";
  const main = [heading, record.line1].filter(Boolean).join(": ");
  const text = [main, record.notes].filter(Boolean).join(" · ");
  return text || null;
}

/** Street address only, so Maps can resolve the pin. */
export function deliveryMapsQuery(snapshot: unknown): string | null {
  const record = snapshotRecord(snapshot);
  return record?.line1 || null;
}

export function deliveryMapsUrl(query: string): string {
  return `https://maps.google.com/?q=${encodeURIComponent(query)}`;
}

export function deliveryLocationMessage(input: {
  orderCode: string;
  address: string;
  mapsQuery: string;
  locale: "en" | "ar" | "fr";
}): string {
  const maps = deliveryMapsUrl(input.mapsQuery);
  if (input.locale === "ar") {
    return `طلب #${input.orderCode}\nالموقع: ${input.address}\n${maps}`;
  }
  if (input.locale === "fr") {
    return `Commande #${input.orderCode}\nAdresse : ${input.address}\n${maps}`;
  }
  return `Order #${input.orderCode}\nLocation: ${input.address}\n${maps}`;
}

export function whatsappSendUrl(driverPhone: string, message: string): string | null {
  const digits = whatsappDigits(driverPhone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
