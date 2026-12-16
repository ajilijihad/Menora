"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

import { signOutAction } from "@/modules/auth/actions";

type AccountMenuProps = {
  label: string;
  name: string;
  role: string;
  initial: string;
  logoUrl: string | null;
  profileHref: string;
  profileLabel: string;
  adminHref: string | null;
  adminLabel: string;
  logoutLabel: string;
  locale: string;
  /** Controls that are hidden from the topbar on small screens (language, theme, business switcher). */
  mobileExtras?: ReactNode;
};

const itemClassName =
  "flex min-h-10 w-full items-center rounded-xl px-3 py-2 text-start text-sm hover:bg-surface-muted md:min-h-0";

export function AccountMenu({
  label,
  name,
  role,
  initial,
  logoUrl,
  profileHref,
  profileLabel,
  adminHref,
  adminLabel,
  logoutLabel,
  locale,
  mobileExtras,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      // The business switcher renders its list in a portal; do not treat it as an outside click.
      if (rootRef.current?.contains(target) || target.closest('[role="listbox"]')) return;
      setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
        className="flex max-w-56 items-center gap-2 rounded-full border border-line bg-surface p-1 text-start shadow-[var(--shadow-card)] sm:rounded-2xl sm:px-2 sm:py-1.5"
      >
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="" className="size-8 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-white">{initial}</span>
        )}
        <span className="hidden min-w-0 sm:block">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted">{role}</span>
        </span>
      </button>
      {open ? (
        <div className="scrollbar-brand absolute end-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-64 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-1 shadow-[var(--shadow-card)] md:w-48">
          <div className="min-w-0 border-b border-line px-3 py-2 sm:hidden">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-muted">{role}</p>
          </div>
          <Link href={profileHref} className={itemClassName} onClick={() => setOpen(false)}>
            {profileLabel}
          </Link>
          {adminHref ? (
            <Link href={adminHref} className={itemClassName} onClick={() => setOpen(false)}>
              {adminLabel}
            </Link>
          ) : null}
          {mobileExtras ? (
            <div className="mt-1 space-y-1 border-t border-line pt-1 md:hidden">{mobileExtras}</div>
          ) : null}
          <form action={signOutAction} className="mt-1 border-t border-line pt-1 md:mt-0 md:border-0 md:pt-0">
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className={itemClassName}>
              {logoutLabel}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
