"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { maxImageBytes } from "@/lib/businesses/media";
import {
  invoiceImageExtension,
  isFixedExpenseCategory,
  isFixedExpenseFrequency,
  isInvoiceCategory,
  isInvoiceMethod,
  isInvoiceStatus,
  isSafeInvoiceImagePath,
  type ExpenseMessageCode,
} from "@/lib/expenses/schema";
import { isLocale } from "@/lib/i18n/locales";
import { currencyExponent, minorUnits } from "@/lib/menus/money";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { businessCurrency } from "@/modules/menus/queries";

const imageBucket = "invoice-media";

function expensePath(locale: string, businessId: string, suffix = "", notice?: ExpenseMessageCode) {
  const base = `/${locale}/dashboard/businesses/${businessId}/expenses${suffix}`;
  return notice ? `${base}${base.includes("?") ? "&" : "?"}notice=${notice}` : base;
}

function invoiceListPath(formData: FormData): string {
  const from = text(formData, "from", 10) ?? "";
  const to = text(formData, "to", 10) ?? "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to) {
    return `/invoices?from=${from}&to=${to}`;
  }
  return "/invoices";
}

function text(formData: FormData, key: string, max: number): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function dateValue(formData: FormData, key: string): string | null {
  const value = text(formData, key, 10);
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
}

async function moneyCents(businessId: string, raw: FormDataEntryValue | null, allowZero = false): Promise<number | null> {
  if (typeof raw !== "string" || !raw.trim()) return allowZero ? 0 : null;
  const currency = await businessCurrency(businessId);
  const exponent = currencyExponent(currency);
  if (exponent === null) return null;
  const amount = minorUnits(raw, exponent);
  if (amount === null) return null;
  if (amount < 0) return null;
  if (!allowZero && amount <= 0) return null;
  return amount;
}

async function requireExpenseBusiness(
  formData: FormData,
  action: "view" | "create" | "edit" | "delete" = "edit",
) {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale = isLocale(localeRaw) ? localeRaw : "en";
  const businessId = String(formData.get("businessId") ?? "");
  const { requireFeaturePermission } = await import("@/modules/team/permissions");
  const gate = await requireFeaturePermission(businessId, "expenses", action);
  if (!gate.ok) {
    redirect(expensePath(locale, businessId, "", "forbidden"));
  }
  return { locale, business: gate.business };
}

function refreshExpenses(locale: string, businessId: string) {
  revalidatePath(`/${locale}/dashboard/businesses/${businessId}/expenses`);
}

function readImage(formData: FormData): File | null {
  const value = formData.get("image");
  if (!(value instanceof File) || value.size === 0) return null;
  return value;
}

function imageProblem(file: File): ExpenseMessageCode | null {
  if (file.size > maxImageBytes) return "image_too_large";
  if (!invoiceImageExtension(file.type)) return "image_type";
  return null;
}

async function storeInvoiceImage(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  businessId: string,
  invoiceId: string,
  file: File,
): Promise<{ path: string } | { error: ExpenseMessageCode }> {
  const extension = invoiceImageExtension(file.type);
  if (!extension) return { error: "image_type" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > maxImageBytes) {
    return { error: bytes.byteLength > maxImageBytes ? "image_too_large" : "image_failed" };
  }
  const path = `${businessId}/${invoiceId}-${crypto.randomUUID()}.${extension}`;
  if (!isSafeInvoiceImagePath(businessId, path)) return { error: "image_failed" };
  const { error } = await supabase.storage.from(imageBucket).upload(path, new Blob([bytes], { type: file.type }), {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    console.error(`invoice image upload failed: ${error.message}`);
    return { error: "image_failed" };
  }
  return { path };
}

async function removeInvoiceImage(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  businessId: string,
  path: string | null,
) {
  if (!path || !isSafeInvoiceImagePath(businessId, path)) return;
  await supabase.storage.from(imageBucket).remove([path]);
}

function paymentFields(
  status: string,
  amount: number,
  paidAmount: number,
): { payment_status: string; paid_amount_cents: number } | null {
  if (!isInvoiceStatus(status)) return null;
  if (status === "unpaid") return { payment_status: "unpaid", paid_amount_cents: 0 };
  if (status === "paid") return { payment_status: "paid", paid_amount_cents: amount };
  if (paidAmount <= 0 || paidAmount >= amount) return null;
  return { payment_status: "partial", paid_amount_cents: paidAmount };
}

export async function saveFixedExpenseAction(formData: FormData) {
  const expenseHint = String(formData.get("expenseId") ?? "").trim();
  const { locale, business } = await requireExpenseBusiness(formData, expenseHint ? "edit" : "create");
  const expenseId = text(formData, "expenseId", 36);
  const name = text(formData, "name", 120);
  const category = String(formData.get("category") ?? "");
  const frequency = String(formData.get("frequency") ?? "");
  const amount = await moneyCents(business.id, formData.get("amount"));
  const startDate = dateValue(formData, "startDate");
  const endDate = dateValue(formData, "endDate");
  const dueRaw = text(formData, "dueDay", 2);
  const dueDay = dueRaw ? Number(dueRaw) : null;
  const back = expenseId ? `/fixed?expense=${expenseId}` : "/fixed?add=1";

  if (
    !name ||
    amount === null ||
    !startDate ||
    !isFixedExpenseCategory(category) ||
    !isFixedExpenseFrequency(frequency) ||
    (endDate && endDate < startDate) ||
    (dueDay !== null && (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31))
  ) {
    redirect(expensePath(locale, business.id, back, "invalid"));
  }

  const payload = {
    name,
    category,
    frequency,
    amount_cents: amount,
    start_date: startDate,
    end_date: endDate,
    due_day: dueDay,
    vendor: text(formData, "vendor", 120),
    notes: text(formData, "notes", 500),
    is_active: formData.get("isActive") === "on",
  };

  if (!expenseId) {
    const { hasPlanRoom } = await import("@/modules/billing/plan-guard");
    if (!(await hasPlanRoom(business.id, "fixedExpenses"))) {
      redirect(expensePath(locale, business.id, "/fixed?add=1", "plan_limit"));
    }
  }

  const supabase = await createServerSupabaseClient();
  if (expenseId) {
    const { error } = await supabase
      .from("business_fixed_expenses")
      .update(payload)
      .eq("id", expenseId)
      .eq("business_id", business.id);
    if (error) redirect(expensePath(locale, business.id, back, "save_failed"));
  } else {
    const { error } = await supabase.from("business_fixed_expenses").insert({
      ...payload,
      business_id: business.id,
      is_active: formData.get("isActive") === "on",
    });
    if (error) redirect(expensePath(locale, business.id, "/fixed?add=1", "save_failed"));
  }

  refreshExpenses(locale, business.id);
  redirect(expensePath(locale, business.id, "/fixed", "saved"));
}

export async function deleteFixedExpenseAction(formData: FormData) {
  const { locale, business } = await requireExpenseBusiness(formData, "delete");
  const expenseId = text(formData, "expenseId", 36);
  if (!expenseId) redirect(expensePath(locale, business.id, "/fixed", "invalid"));
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("business_fixed_expenses")
    .delete()
    .eq("id", expenseId)
    .eq("business_id", business.id);
  if (error) redirect(expensePath(locale, business.id, "/fixed", "save_failed"));
  refreshExpenses(locale, business.id);
  redirect(expensePath(locale, business.id, "/fixed", "deleted"));
}

export async function saveInvoiceAction(formData: FormData) {
  const invoiceHint = String(formData.get("invoiceId") ?? "").trim();
  const { locale, business } = await requireExpenseBusiness(formData, invoiceHint ? "edit" : "create");
  const invoiceId = text(formData, "invoiceId", 36);
  const name = text(formData, "name", 120);
  const category = String(formData.get("category") ?? "");
  const amount = await moneyCents(business.id, formData.get("amount"));
  const tax = await moneyCents(business.id, formData.get("tax"), true);
  const paidAmount = await moneyCents(business.id, formData.get("paidAmount"), true);
  const invoiceDate = dateValue(formData, "invoiceDate");
  const dueDate = dateValue(formData, "dueDate");
  const status = String(formData.get("paymentStatus") ?? "unpaid");
  const methodRaw = String(formData.get("paymentMethod") ?? "");
  const method = methodRaw ? methodRaw : null;
  const list = invoiceListPath(formData);
  const back = invoiceId
    ? `${list}${list.includes("?") ? "&" : "?"}invoice=${invoiceId}`
    : `${list}${list.includes("?") ? "&" : "?"}add=1`;
  const file = readImage(formData);

  if (
    !name ||
    amount === null ||
    tax === null ||
    paidAmount === null ||
    tax > amount ||
    !invoiceDate ||
    !isInvoiceCategory(category) ||
    (dueDate && dueDate < invoiceDate) ||
    (method && !isInvoiceMethod(method))
  ) {
    redirect(expensePath(locale, business.id, back, "invalid"));
  }

  const payment = paymentFields(status, amount, paidAmount);
  if (!payment) redirect(expensePath(locale, business.id, back, "invalid"));
  if (file) {
    const problem = imageProblem(file);
    if (problem) redirect(expensePath(locale, business.id, back, problem));
  }

  const payload = {
    name,
    vendor: text(formData, "vendor", 120),
    invoice_number: text(formData, "invoiceNumber", 60),
    category,
    invoice_date: invoiceDate,
    due_date: dueDate,
    amount_cents: amount,
    tax_cents: tax,
    paid_amount_cents: payment.paid_amount_cents,
    payment_status: payment.payment_status,
    payment_method: method,
    notes: text(formData, "notes", 500),
  };

  if (!invoiceId) {
    const { hasPlanRoom } = await import("@/modules/billing/plan-guard");
    if (!(await hasPlanRoom(business.id, "invoices"))) {
      redirect(expensePath(locale, business.id, back, "plan_limit"));
    }
  }

  const supabase = await createServerSupabaseClient();
  let id = invoiceId;
  let previousPath: string | null = null;

  if (invoiceId) {
    const { data: existing } = await supabase
      .from("business_invoices")
      .select("id, image_path")
      .eq("id", invoiceId)
      .eq("business_id", business.id)
      .maybeSingle();
    if (!existing) redirect(expensePath(locale, business.id, "/invoices", "not_found"));
    previousPath = existing.image_path;
    const { error } = await supabase
      .from("business_invoices")
      .update(payload)
      .eq("id", invoiceId)
      .eq("business_id", business.id);
    if (error) redirect(expensePath(locale, business.id, back, "save_failed"));
  } else {
    const { data, error } = await supabase
      .from("business_invoices")
      .insert({ ...payload, business_id: business.id })
      .select("id")
      .single();
    if (error || !data) redirect(expensePath(locale, business.id, back, "save_failed"));
    id = data.id;
  }

  if (!id) redirect(expensePath(locale, business.id, "/invoices", "save_failed"));

  const removeImage = formData.get("removeImage") === "on";
  if (file) {
    const stored = await storeInvoiceImage(supabase, business.id, id, file);
    if ("error" in stored) {
      refreshExpenses(locale, business.id);
      redirect(expensePath(locale, business.id, `${list}${list.includes("?") ? "&" : "?"}invoice=${id}`, stored.error));
    }
    const { error } = await supabase
      .from("business_invoices")
      .update({ image_path: stored.path })
      .eq("id", id)
      .eq("business_id", business.id);
    if (error) {
      await removeInvoiceImage(supabase, business.id, stored.path);
      refreshExpenses(locale, business.id);
      redirect(expensePath(locale, business.id, `${list}${list.includes("?") ? "&" : "?"}invoice=${id}`, "image_failed"));
    }
    if (previousPath && previousPath !== stored.path) {
      await removeInvoiceImage(supabase, business.id, previousPath);
    }
  } else if (removeImage && previousPath) {
    await supabase
      .from("business_invoices")
      .update({ image_path: null })
      .eq("id", id)
      .eq("business_id", business.id);
    await removeInvoiceImage(supabase, business.id, previousPath);
  }

  refreshExpenses(locale, business.id);
  redirect(expensePath(locale, business.id, list, "saved"));
}

export async function deleteInvoiceAction(formData: FormData) {
  const { locale, business } = await requireExpenseBusiness(formData, "delete");
  const invoiceId = text(formData, "invoiceId", 36);
  if (!invoiceId) redirect(expensePath(locale, business.id, "/invoices", "invalid"));
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("business_invoices")
    .select("image_path")
    .eq("id", invoiceId)
    .eq("business_id", business.id)
    .maybeSingle();
  const { error } = await supabase.from("business_invoices").delete().eq("id", invoiceId).eq("business_id", business.id);
  if (error) redirect(expensePath(locale, business.id, "/invoices", "save_failed"));
  await removeInvoiceImage(supabase, business.id, data?.image_path ?? null);
  refreshExpenses(locale, business.id);
  redirect(expensePath(locale, business.id, "/invoices", "deleted"));
}

export async function setInvoicePaymentAction(formData: FormData) {
  const { locale, business } = await requireExpenseBusiness(formData, "edit");
  const invoiceId = text(formData, "invoiceId", 36);
  const status = String(formData.get("paymentStatus") ?? "");
  const suffix = invoiceListPath(formData);
  if (!invoiceId || (status !== "paid" && status !== "unpaid")) {
    redirect(expensePath(locale, business.id, suffix, "invalid"));
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("business_invoices")
    .select("amount_cents")
    .eq("id", invoiceId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!data) redirect(expensePath(locale, business.id, suffix, "not_found"));
  const { error } = await supabase
    .from("business_invoices")
    .update({
      payment_status: status,
      paid_amount_cents: status === "paid" ? data.amount_cents : 0,
    })
    .eq("id", invoiceId)
    .eq("business_id", business.id);
  if (error) redirect(expensePath(locale, business.id, suffix, "save_failed"));
  refreshExpenses(locale, business.id);
  redirect(expensePath(locale, business.id, suffix, "marked_paid"));
}
