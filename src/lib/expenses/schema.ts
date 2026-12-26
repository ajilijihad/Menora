export const fixedExpenseCategories = [
  "rent",
  "subscription",
  "utilities",
  "insurance",
  "software",
  "maintenance",
  "other",
] as const;
export type FixedExpenseCategory = (typeof fixedExpenseCategories)[number];

export const fixedExpenseFrequencies = ["weekly", "monthly", "quarterly", "yearly"] as const;
export type FixedExpenseFrequency = (typeof fixedExpenseFrequencies)[number];

export const invoiceCategories = [
  "produce",
  "meat",
  "dairy",
  "bakery",
  "beverages",
  "supplies",
  "packaging",
  "cleaning",
  "equipment",
  "utilities",
  "delivery",
  "maintenance",
  "other",
] as const;
export type InvoiceCategory = (typeof invoiceCategories)[number];

export const invoiceStatuses = ["unpaid", "partial", "paid"] as const;
export type InvoiceStatus = (typeof invoiceStatuses)[number];

export const invoiceMethods = ["cash", "card", "transfer", "other"] as const;
export type InvoiceMethod = (typeof invoiceMethods)[number];

export type ExpenseMessageCode =
  | "saved"
  | "deleted"
  | "invalid"
  | "forbidden"
  | "plan_limit"
  | "not_found"
  | "save_failed"
  | "image_failed"
  | "image_too_large"
  | "image_type"
  | "marked_paid";

export function isFixedExpenseCategory(value: string): value is FixedExpenseCategory {
  return (fixedExpenseCategories as readonly string[]).includes(value);
}

export function isFixedExpenseFrequency(value: string): value is FixedExpenseFrequency {
  return (fixedExpenseFrequencies as readonly string[]).includes(value);
}

export function isInvoiceCategory(value: string): value is InvoiceCategory {
  return (invoiceCategories as readonly string[]).includes(value);
}

export function isInvoiceStatus(value: string): value is InvoiceStatus {
  return (invoiceStatuses as readonly string[]).includes(value);
}

export function isInvoiceMethod(value: string): value is InvoiceMethod {
  return (invoiceMethods as readonly string[]).includes(value);
}

export function monthlyEquivalent(amountCents: number, frequency: FixedExpenseFrequency): number {
  if (frequency === "weekly") return Math.round((amountCents * 52) / 12);
  if (frequency === "quarterly") return Math.round(amountCents / 3);
  if (frequency === "yearly") return Math.round(amountCents / 12);
  return amountCents;
}

export function fixedExpenseApplies(
  expense: { isActive: boolean; startDate: string; endDate: string | null },
  monthStartDate: string,
  monthEndDate: string,
): boolean {
  if (!expense.isActive) return false;
  if (expense.startDate > monthEndDate) return false;
  if (expense.endDate && expense.endDate < monthStartDate) return false;
  return true;
}

const imagePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export function isSafeInvoiceImagePath(businessId: string, path: string): boolean {
  const normalized = path.toLowerCase();
  return imagePattern.test(normalized) && normalized.startsWith(`${businessId.toLowerCase()}/`) && !normalized.includes("..");
}

export function invoiceImageExtension(mime: string): "jpg" | "png" | "webp" | null {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return null;
}
