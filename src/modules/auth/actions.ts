"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { clientIpFromForwarded } from "@/lib/auth/ip";
import { isObfuscatedExistingUser, mapAuthError, publicForgotPasswordResult } from "@/lib/auth/errors";
import { idleAuthState, type AuthFormState } from "@/lib/auth/form-state";
import { buildAvatarPath, isSafeAvatarPath, profileMediaBucket } from "@/lib/auth/avatar";
import { parseAccountKind, postAuthPath } from "@/lib/auth/account-kind";
import { profileUpdatePayload, signUpOptions } from "@/lib/auth/metadata";
import { parseBrandColor } from "@/lib/businesses/brand-color";
import { parseDashboardFont, parseDashboardFontSize } from "@/lib/dashboard/appearance";
import { imageExtension, maxImageBytes } from "@/lib/businesses/media";
import { sendWelcomeEmail } from "@/modules/email/account";
import type { MessageCode } from "@/lib/auth/messages";
import { authConfirmRedirect, safeNextPath } from "@/lib/auth/paths";
import { authRateLimiter, authRateLimits } from "@/lib/auth/rate-limit";
import {
  parseForgot,
  parseLocale,
  parseLogin,
  parseProfile,
  parseRegister,
  parseReset,
} from "@/lib/auth/schemas";
import { EnvConfigError } from "@/lib/env/error";
import { getPublicEnv } from "@/lib/env/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { getVerifiedUser, getOwnProfile } from "./index";

function failure(message: MessageCode, values?: AuthFormState["values"]): AuthFormState {
  return { status: "error", message, values };
}

function textValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function submittedValues(formData: FormData): AuthFormState["values"] {
  return {
    name: textValue(formData.get("name")),
    email: textValue(formData.get("email")),
    password: textValue(formData.get("password")),
    confirmPassword: textValue(formData.get("confirmPassword")),
    remember: formData.get("remember") === "1" ? "1" : "0",
  };
}

async function requestIp() {
  const headerStore = await headers();
  return clientIpFromForwarded(
    headerStore.get("x-forwarded-for"),
    headerStore.get("x-real-ip"),
  );
}

async function sessionClient() {
  try {
    return { supabase: await createServerSupabaseClient(), unconfigured: false };
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return { supabase: null, unconfigured: true };
    }

    throw error;
  }
}

type AvatarChoice =
  | { kind: "keep" }
  | { kind: "remove" }
  | { kind: "replace"; file: File }
  | { kind: "invalid"; message: MessageCode };

function avatarChoice(entry: FormDataEntryValue | null, remove: boolean): AvatarChoice {
  const file = entry instanceof File && entry.size > 0 ? entry : null;
  if (!file) {
    return remove ? { kind: "remove" } : { kind: "keep" };
  }
  if (file.size > maxImageBytes) {
    return { kind: "invalid", message: "image_too_large" };
  }
  if (!imageExtension(file.type)) {
    return { kind: "invalid", message: "image_type" };
  }
  return { kind: "replace", file };
}

async function removeAvatarObject(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  path: string | null,
) {
  if (!path || !isSafeAvatarPath(userId, path)) {
    return;
  }
  await supabase.storage.from(profileMediaBucket).remove([path]);
}

async function storeAvatar(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  choice: AvatarChoice,
  previousPath: string | null,
): Promise<MessageCode | null> {
  if (choice.kind === "invalid") {
    return choice.message;
  }
  if (choice.kind === "keep") {
    return null;
  }
  if (choice.kind === "remove") {
    const cleared = await supabase.from("profiles").update({ avatar_path: null }).eq("id", userId);
    if (cleared.error) {
      return "image_failed";
    }
    await removeAvatarObject(supabase, userId, previousPath);
    return null;
  }

  const extension = imageExtension(choice.file.type);
  if (!extension) {
    return "image_type";
  }
  const path = buildAvatarPath(userId, extension, crypto.randomUUID());
  if (!isSafeAvatarPath(userId, path)) {
    return "image_failed";
  }
  const bytes = new Uint8Array(await choice.file.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > maxImageBytes) {
    return bytes.byteLength > maxImageBytes ? "image_too_large" : "image_failed";
  }
  const uploaded = await supabase.storage.from(profileMediaBucket).upload(path, new Blob([bytes], { type: choice.file.type }), {
    contentType: choice.file.type,
    upsert: false,
  });
  if (uploaded.error) {
    console.error(`profile image upload failed: ${uploaded.error.message}`);
    return "image_failed";
  }
  const saved = await supabase.from("profiles").update({ avatar_path: path }).eq("id", userId);
  if (saved.error) {
    console.error(`profile image record failed: ${saved.error.message}`);
    await removeAvatarObject(supabase, userId, path);
    return "image_failed";
  }
  if (previousPath && previousPath !== path) {
    await removeAvatarObject(supabase, userId, previousPath);
  }
  return null;
}

export async function registerAction(
  _state: AuthFormState = idleAuthState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = submittedValues(formData);
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return failure("auth_failed", values);
  }

  const parsed = parseRegister({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.ok) {
    return { status: "error", fieldErrors: parsed.fieldErrors, values };
  }

  const limit = authRateLimiter.consume(
    `register:${await requestIp()}`,
    authRateLimits.register,
  );
  if (!limit.ok) {
    return failure("rate_limited", values);
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return failure("unconfigured", values);
  }

  let appUrl: string;
  try {
    appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return failure("unconfigured", values);
    }
    throw error;
  }

  const accountKind = parseAccountKind(formData.get("intent"));
  const next = postAuthPath(locale, accountKind, safeNextPath(formData.get("next")));

  let emailRedirectTo: string;
  try {
    emailRedirectTo = authConfirmRedirect(appUrl, next);
  } catch (error) {
    console.error("register emailRedirectTo rejected", error);
    return failure("unconfigured", values);
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: signUpOptions(parsed.data.name, emailRedirectTo, accountKind),
  });
  // Verification and password recovery stay on the Supabase Auth email flow.
  const createdUser = data.user;
  const createdSession = data.session;

  if (error) {
    console.error("signUp failed", {
      message: error.message,
      code: error.code,
      status: error.status,
      emailRedirectTo,
      accountKind,
    });
    // Email delivery can fail after the user row is created; still continue when we have a user.
    const emailDeliveryFailed =
      Boolean(createdUser?.id)
      && /confirmation email|sending confirmation|error sending/i.test(error.message);
    if (!emailDeliveryFailed) {
      const mapped = mapAuthError(error);
      if (mapped === "email_invalid") {
        return { status: "error", fieldErrors: { email: mapped }, values };
      }
      return failure(mapped, values);
    }
  }

  if (isObfuscatedExistingUser(createdUser)) {
    return failure("email_taken", values);
  }

  if (!createdUser?.id) {
    return failure("auth_failed", values);
  }

  await sendWelcomeEmail({
    userId: createdUser.id,
    email: parsed.data.email,
    accountName: parsed.data.name,
    locale,
  });

  if (createdSession) {
    const verified = await supabase.auth.getUser();
    if (verified.data.user) {
      await supabase
        .from("profiles")
        .update(profileUpdatePayload(parsed.data.name))
        .eq("id", verified.data.user.id);
    }
    redirect(next);
  }

  redirect(`/${locale}/verify-email`);
}

export async function loginAction(
  _state: AuthFormState = idleAuthState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = submittedValues(formData);
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return failure("auth_failed", values);
  }

  const parsed = parseLogin({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.ok) {
    return { status: "error", fieldErrors: parsed.fieldErrors, values };
  }

  const limit = authRateLimiter.consume(`login:${await requestIp()}`, authRateLimits.login);
  if (!limit.ok) {
    return failure("rate_limited", values);
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return failure("unconfigured", values);
  }

  const { staffAuthEmail } = await import("@/lib/hr/staff-account");
  const email = parsed.data.staffUsername
    ? staffAuthEmail(parsed.data.staffUsername)
    : parsed.data.email;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });

  if (error) {
    return failure(mapAuthError(error), values);
  }

  const profile = await getOwnProfile();
  const accountKind = parseAccountKind(profile?.account_kind ?? formData.get("intent"));
  const next = safeNextPath(formData.get("next"));
  if (formData.get("intent") === "customer" && accountKind !== "customer") {
    await supabase.auth.signOut();
    const store = await cookies();
    for (const cookie of store.getAll()) {
      if (cookie.name.startsWith("sb-") && cookie.name.includes("auth-token")) {
        store.set(cookie.name, "", { path: "/", maxAge: 0 });
      }
    }
    return failure("business_account", values);
  }
  if (accountKind === "business") {
    const { resolveStaffLandingPath } = await import("@/modules/team/queries");
    const staffHome = await resolveStaffLandingPath(locale);
    if (staffHome) {
      // Deep-link into a business dashboard is fine; owner /dashboard is not.
      if (next?.includes("/dashboard/businesses/")) {
        redirect(next);
      }
      redirect(staffHome);
    }
  }
  redirect(postAuthPath(locale, accountKind, next));
}

export async function forgotPasswordAction(
  _state: AuthFormState = idleAuthState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = submittedValues(formData);
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return failure("auth_failed", values);
  }

  const parsed = parseForgot({ email: formData.get("email") });
  if (!parsed.ok) {
    return { status: "error", fieldErrors: parsed.fieldErrors, values };
  }

  const limit = authRateLimiter.consume(`forgot:${await requestIp()}`, authRateLimits.forgot);
  if (!limit.ok) {
    return failure("rate_limited", values);
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return failure("unconfigured", values);
  }

  let appUrl: string;
  try {
    appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return failure("unconfigured", values);
    }
    throw error;
  }

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: authConfirmRedirect(appUrl, `/${locale}/reset-password`),
  });
  const result = publicForgotPasswordResult(error);

  if (result !== "success") {
    return failure(result, values);
  }

  const sent = new URLSearchParams({ sent: "1", to: parsed.data.email });
  redirect(`/${locale}/forgot-password?${sent}`);
}

export async function resetPasswordAction(
  _state: AuthFormState = idleAuthState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = submittedValues(formData);
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return failure("auth_failed", values);
  }

  const parsed = parseReset({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.ok) {
    return { status: "error", fieldErrors: parsed.fieldErrors, values };
  }

  const limit = authRateLimiter.consume(`reset:${await requestIp()}`, authRateLimits.reset);
  if (!limit.ok) {
    return failure("rate_limited", values);
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return failure("unconfigured", values);
  }

  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) {
    return failure("session_expired", values);
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return failure(mapAuthError(error), values);
  }

  redirect(`/${locale}/dashboard?notice=password_updated`);
}

export async function updateProfileAction(
  _state: AuthFormState = idleAuthState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = submittedValues(formData);
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return failure("auth_failed", values);
  }

  const parsed = parseProfile({ name: formData.get("name") });
  if (!parsed.ok) {
    return { status: "error", fieldErrors: parsed.fieldErrors, values };
  }
  const picture = avatarChoice(formData.get("avatar"), formData.get("removeAvatar") === "1");
  if (picture.kind === "invalid") {
    return failure(picture.message, values);
  }

  const limit = authRateLimiter.consume(
    `profile:${await requestIp()}`,
    authRateLimits.profile,
  );
  if (!limit.ok) {
    return failure("rate_limited", values);
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return failure("unconfigured", values);
  }

  const user = await getVerifiedUser();
  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/dashboard/profile`)}`);
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(profileUpdatePayload(parsed.data.name))
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return failure("profile_failed", values);
  }

  if (!data) {
    return failure("profile_missing", values);
  }

  const metadataUpdate = await supabase.auth.updateUser({
    data: { full_name: parsed.data.name },
  });
  if (metadataUpdate.error) {
    console.error("Unable to sync the profile name to the auth account.");
  }

  const currentAvatar = await supabase.from("profiles").select("avatar_path").eq("id", user.id).maybeSingle();
  if (currentAvatar.error) {
    return failure("image_failed", values);
  }
  const pictureError = await storeAvatar(supabase, user.id, picture, currentAvatar.data?.avatar_path ?? null);
  if (pictureError) {
    return failure(pictureError, values);
  }

  revalidatePath(`/${locale}/dashboard`, "layout");
  revalidatePath(`/${locale}/dashboard/profile`);

  return { status: "success", message: "profile_saved", values };
}

function missingAppearanceColumn(error: { code?: string; message: string }) {
  return (
    error.code === "42703"
    || error.code === "PGRST204"
    || error.message.includes("dashboard_background")
    || error.message.includes("dashboard_font")
    || error.message.includes("dashboard_font_size")
  );
}

export async function updateAccountColorAction(formData: FormData): Promise<{ ok: true } | { ok: false }> {
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return { ok: false };
  }

  const reset = formData.get("resetAppearance") === "1";
  const nextColor = reset ? null : parseBrandColor(formData.get("dashboardColor"));
  const nextBackground = reset ? null : parseBrandColor(formData.get("dashboardBackground"));
  const nextFont = reset ? "plex" : parseDashboardFont(formData.get("dashboardFont"));
  const nextFontSize = reset ? "medium" : parseDashboardFontSize(formData.get("dashboardFontSize"));
  if ((!reset && !nextColor) || !nextFont || !nextFontSize) {
    return { ok: false };
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return { ok: false };
  }

  const user = await getVerifiedUser();
  if (!user) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/dashboard`)}`);
  }

  const appearanceSave = await supabase
    .from("profiles")
    .update({
      dashboard_color: nextColor,
      dashboard_background: nextBackground,
      dashboard_font: nextFont,
      dashboard_font_size: nextFontSize,
    })
    .eq("id", user.id);

  if (appearanceSave.error && missingAppearanceColumn(appearanceSave.error)) {
    const colorSave = await supabase.from("profiles").update({ dashboard_color: nextColor }).eq("id", user.id);
    if (colorSave.error && colorSave.error.code !== "42703" && colorSave.error.code !== "PGRST204" && !colorSave.error.message.includes("dashboard_color")) {
      return { ok: false };
    }
    revalidatePath(`/${locale}/dashboard`, "layout");
    return { ok: true };
  }

  if (appearanceSave.error && appearanceSave.error.code !== "42703" && appearanceSave.error.code !== "PGRST204" && !appearanceSave.error.message.includes("dashboard_color")) {
    return { ok: false };
  }

  revalidatePath(`/${locale}/dashboard`, "layout");
  return { ok: true };
}

export async function resendConfirmationAction(
  _state: AuthFormState = idleAuthState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = submittedValues(formData);
  const locale = parseLocale(formData.get("locale"));
  if (!locale) {
    return failure("auth_failed", values);
  }

  const parsed = parseForgot({ email: formData.get("email") });
  if (!parsed.ok) {
    return { status: "error", fieldErrors: parsed.fieldErrors, values };
  }

  const limit = authRateLimiter.consume(`resend:${await requestIp()}`, authRateLimits.resend);
  if (!limit.ok) {
    return failure("rate_limited", values);
  }

  const { supabase, unconfigured } = await sessionClient();
  if (!supabase || unconfigured) {
    return failure("unconfigured", values);
  }

  let appUrl: string;
  try {
    appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
  } catch (error) {
    if (error instanceof EnvConfigError) {
      return failure("unconfigured", values);
    }
    throw error;
  }

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: {
      emailRedirectTo: authConfirmRedirect(appUrl, `/${locale}/dashboard`),
    },
  });
  const result = publicForgotPasswordResult(error);

  if (result !== "success") {
    return failure(result, values);
  }

  return { status: "success", message: "check_email", values };
}

export async function signOutAction(formData: FormData) {
  const locale = parseLocale(formData.get("locale")) ?? "en";
  const { supabase } = await sessionClient();

  if (supabase) {
    await supabase.auth.signOut();
  }

  const store = await cookies();
  for (const cookie of store.getAll()) {
    if (cookie.name.startsWith("sb-") && cookie.name.includes("auth-token")) {
      store.set(cookie.name, "", { path: "/", maxAge: 0 });
    }
  }

  revalidatePath("/en", "layout");
  revalidatePath("/ar", "layout");
  revalidatePath("/fr", "layout");
  redirect(safeNextPath(formData.get("next")) ?? `/${locale}`);
}
