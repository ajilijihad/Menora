"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";

import { idleAuthState } from "@/lib/auth/form-state";
import type { MessageCode } from "@/lib/auth/messages";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";
import type { Locale } from "@/lib/i18n/locales";
import { loginAction } from "@/modules/auth/actions";

import { Notice } from "./notice";

type Props = {
  locale: Locale;
  dict: Dictionary;
  orders: OrdersCopy;
  nextPath: string | null;
  notice: MessageCode | null;
};

const fieldClassName =
  "h-12 w-full rounded-2xl border border-[var(--menu-primary)]/20 bg-[color-mix(in_srgb,var(--menu-bg)_80%,white)] px-3.5 text-sm text-[var(--menu-text)] outline-none focus:border-[var(--menu-primary)] focus:ring-2 focus:ring-[var(--menu-primary)]/20";

export function CustomerLoginForm({ locale, dict, orders, nextPath, notice }: Props) {
  const [state, action, pending] = useActionState(loginAction, idleAuthState);
  const [showPassword, setShowPassword] = useState(false);
  const message = state.message ? dict.messages[state.message] : null;
  const emailError = state.fieldErrors?.email ? dict.messages[state.fieldErrors.email] : undefined;
  const passwordError = state.fieldErrors?.password
    ? dict.messages[state.fieldErrors.password]
    : undefined;
  const registerHref = nextPath
    ? `/${locale}/account/register?next=${encodeURIComponent(nextPath)}`
    : `/${locale}/account/register`;

  return (
    <form
      key={`${state.status}:${state.message ?? ""}`}
      action={action}
      className="flex flex-col gap-4"
      noValidate
      aria-busy={pending}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="intent" value="customer" />
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

      {notice && state.status === "idle" ? (
        <Notice tone={notice === "password_updated" ? "success" : "error"}>
          {dict.messages[notice]}
        </Notice>
      ) : null}
      {state.status === "error" && message ? <Notice tone="error">{message}</Notice> : null}

      <label className="grid gap-1.5 text-sm">
        <span className="font-medium">{dict.auth.emailAddress}</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={dict.auth.emailPlaceholder}
          defaultValue={state.values?.email ?? ""}
          aria-invalid={emailError ? true : undefined}
          className={fieldClassName}
        />
        {emailError ? <span className="text-red-700">{emailError}</span> : null}
      </label>

      <label className="grid gap-1.5 text-sm">
        <span className="font-medium">{dict.auth.password}</span>
        <span className="relative">
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder={dict.auth.passwordPlaceholder}
            defaultValue={state.values?.password ?? ""}
            aria-invalid={passwordError ? true : undefined}
            className={`${fieldClassName} pe-11`}
          />
          <button
            type="button"
            aria-label={showPassword ? dict.auth.hidePassword : dict.auth.showPassword}
            onClick={() => setShowPassword((value) => !value)}
            className="absolute end-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-[var(--menu-text)]/55"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
        {passwordError ? <span className="text-red-700">{passwordError}</span> : null}
      </label>

      <div className="flex justify-end">
        <Link href={`/${locale}/forgot-password`} className="text-sm font-medium text-[var(--menu-primary)]">
          {dict.auth.forgotLink}
        </Link>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-semibold text-[var(--menu-on-primary)] disabled:opacity-60"
      >
        {pending ? dict.auth.pending : orders.customerSubmitLogin}
      </button>

      <p className="text-center text-sm text-[var(--menu-text)]/70">
        {orders.customerNoAccount}{" "}
        <Link href={registerHref} className="font-semibold text-[var(--menu-primary)]">
          {orders.customerSubmitRegister}
        </Link>
      </p>
    </form>
  );
}
