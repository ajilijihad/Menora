import "server-only";

import {
  isFixedExpenseCategory,
  isFixedExpenseFrequency,
  isInvoiceCategory,
  isInvoiceMethod,
  isInvoiceStatus,
  isSafeInvoiceImagePath,
  type FixedExpenseCategory,
  type FixedExpenseFrequency,
  type InvoiceCategory,
  type InvoiceMethod,
  type InvoiceStatus,
} from "@/lib/expenses/schema";
import { monthEnd } from "@/lib/hr/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type FixedExpenseRecord = {
  id: string;
  name: string;
  category: FixedExpenseCategory;
  amountCents: number;
  frequency: FixedExpenseFrequency;
  startDate: string;
  endDate: string | null;
  dueDay: number | null;
  vendor: string | null;
  notes: string | null;
  isActive: boolean;
};

export type InvoiceRecord = {
  id: string;
  name: string;
  vendor: string | null;
  invoiceNumber: string | null;
  category: InvoiceCategory;
  invoiceDate: string;
  dueDate: string | null;
  amountCents: number;
  taxCents: number;
  paidAmountCents: number;
  paymentStatus: InvoiceStatus;
  paymentMethod: InvoiceMethod | null;
  notes: string | null;
  imagePath: string | null;
  imageUrl: string | null;
};

const fixedColumns =
  "id, name, category, amount_cents, frequency, start_date, end_date, due_day, vendor, notes, is_active";

const invoiceColumns =
  "id, name, vendor, invoice_number, category, invoice_date, due_date, amount_cents, tax_cents, paid_amount_cents, payment_status, payment_method, notes, image_path";

function mapFixed(row: {
  id: string;
  name: string;
  category: string;
  amount_cents: number;
  frequency: string;
  start_date: string;
  end_date: string | null;
  due_day: number | null;
  vendor: string | null;
  notes: string | null;
  is_active: boolean;
}): FixedExpenseRecord {
  return {
    id: row.id,
    name: row.name,
    category: isFixedExpenseCategory(row.category) ? row.category : "other",
    amountCents: row.amount_cents,
    frequency: isFixedExpenseFrequency(row.frequency) ? row.frequency : "monthly",
    startDate: row.start_date,
    endDate: row.end_date,
    dueDay: row.due_day,
    vendor: row.vendor,
    notes: row.notes,
    isActive: row.is_active,
  };
}

function mapInvoice(row: {
  id: string;
  name: string;
  vendor: string | null;
  invoice_number: string | null;
  category: string;
  invoice_date: string;
  due_date: string | null;
  amount_cents: number;
  tax_cents: number;
  paid_amount_cents: number;
  payment_status: string;
  payment_method: string | null;
  notes: string | null;
  image_path: string | null;
}): InvoiceRecord {
  return {
    id: row.id,
    name: row.name,
    vendor: row.vendor,
    invoiceNumber: row.invoice_number,
    category: isInvoiceCategory(row.category) ? row.category : "other",
    invoiceDate: row.invoice_date,
    dueDate: row.due_date,
    amountCents: row.amount_cents,
    taxCents: row.tax_cents,
    paidAmountCents: row.paid_amount_cents,
    paymentStatus: isInvoiceStatus(row.payment_status) ? row.payment_status : "unpaid",
    paymentMethod: row.payment_method && isInvoiceMethod(row.payment_method) ? row.payment_method : null,
    notes: row.notes,
    imagePath: row.image_path,
    imageUrl: null,
  };
}

export async function listFixedExpenses(businessId: string): Promise<FixedExpenseRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_fixed_expenses")
    .select(fixedColumns)
    .eq("business_id", businessId)
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapFixed);
}

export async function getFixedExpense(businessId: string, expenseId: string): Promise<FixedExpenseRecord | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_fixed_expenses")
    .select(fixedColumns)
    .eq("business_id", businessId)
    .eq("id", expenseId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapFixed(data) : null;
}

export async function listInvoices(businessId: string, month: string): Promise<InvoiceRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_invoices")
    .select(invoiceColumns)
    .eq("business_id", businessId)
    .gte("invoice_date", month)
    .lte("invoice_date", monthEnd(month))
    .order("invoice_date", { ascending: false });
  if (error) throw error;
  return signInvoiceImages(supabase, businessId, (data ?? []).map(mapInvoice));
}

async function signInvoiceImages(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  businessId: string,
  invoices: InvoiceRecord[],
): Promise<InvoiceRecord[]> {
  return Promise.all(
    invoices.map(async (invoice) => {
      if (!invoice.imagePath || !isSafeInvoiceImagePath(businessId, invoice.imagePath)) return invoice;
      const signed = await supabase.storage.from("invoice-media").createSignedUrl(invoice.imagePath, 60 * 30);
      return { ...invoice, imageUrl: signed.data?.signedUrl ?? null };
    }),
  );
}

export async function listOpenInvoices(businessId: string): Promise<InvoiceRecord[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_invoices")
    .select(invoiceColumns)
    .eq("business_id", businessId)
    .in("payment_status", ["unpaid", "partial"])
    .order("due_date", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapInvoice);
}

export async function getInvoice(businessId: string, invoiceId: string): Promise<InvoiceRecord | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("business_invoices")
    .select(invoiceColumns)
    .eq("business_id", businessId)
    .eq("id", invoiceId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const invoice = mapInvoice(data);
  if (invoice.imagePath && isSafeInvoiceImagePath(businessId, invoice.imagePath)) {
    const signed = await supabase.storage.from("invoice-media").createSignedUrl(invoice.imagePath, 60 * 30);
    invoice.imageUrl = signed.data?.signedUrl ?? null;
  }
  return invoice;
}

export async function monthPayrollCents(businessId: string, month: string): Promise<number> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("hr_payslips")
    .select("net_cents")
    .eq("business_id", businessId)
    .eq("period_month", month);
  if (error) throw error;
  return (data ?? []).reduce((sum, row) => sum + row.net_cents, 0);
}
