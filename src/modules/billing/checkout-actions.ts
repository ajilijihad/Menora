"use server";

import { redirect } from "next/navigation";

import { parseLocale } from "@/lib/auth/schemas";
import { getMyBusiness } from "@/modules/businesses/queries";

import { cancelPaidPlanAction, requestPlanAction, type BillingActionState } from "./actions";
import { startPayPalCheckout } from "./paypal";

const idle: BillingActionState = { status: "idle", message: "requested" };

function billingPath(locale: string, notice: string): string {
  return `/${locale}/dashboard/billing?notice=${notice}`;
}

export async function startCheckoutAction(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  const businessId = String(formData.get("businessId") ?? "");
  const planCode = String(formData.get("planCode") ?? "");
  if (!locale || !businessId || !planCode) {
    return;
  }

  const business = await getMyBusiness(businessId);
  if (!business || business.role !== "owner" || business.suspendedAt) {
    redirect(`/${locale}/dashboard`);
  }

  const result = await startPayPalCheckout({
    businessId: business.id,
    planCode,
    locale,
  });
  if ("approveUrl" in result) {
    redirect(result.approveUrl);
  }

  redirect(billingPath(locale, result.error));
}

export async function requestPlanFormAction(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  const businessId = String(formData.get("businessId") ?? "");
  const result = await requestPlanAction(idle, formData);
  if (!locale || !businessId) {
    return;
  }

  redirect(billingPath(locale, result.message));
}

export async function cancelPlanFormAction(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  const businessId = String(formData.get("businessId") ?? "");
  const result = await cancelPaidPlanAction(idle, formData);
  if (!locale || !businessId) {
    return;
  }

  redirect(billingPath(locale, result.message));
}
