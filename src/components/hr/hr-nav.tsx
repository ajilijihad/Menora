"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { HrCopy } from "@/lib/i18n/hr-copy";

export function HrNav({
  locale,
  businessId,
  copy,
  current,
}: {
  locale: string;
  businessId: string;
  copy: HrCopy;
  current: "overview" | "attendance" | "leaves" | "payroll";
}) {
  const base = `/${locale}/dashboard/businesses/${businessId}/hr`;
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const items = [
    { id: "attendance" as const, href: `${base}/attendance`, label: copy.viewAbsences },
    { id: "leaves" as const, href: `${base}/leaves`, label: copy.viewLeave },
    { id: "payroll" as const, href: `${base}/payroll`, label: copy.viewPayroll },
  ];

  function place() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 200;
    const rtl = getComputedStyle(buttonRef.current!).direction === "rtl";
    const rawLeft = rtl ? rect.left : rect.right - width;
    setPosition({
      top: rect.bottom + 6,
      left: Math.max(8, Math.min(rawLeft, window.innerWidth - width - 8)),
    });
  }

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  return (
    <nav className="flex items-center justify-between gap-3">
      <Link
        href={base}
        aria-current={current === "overview" ? "page" : undefined}
        className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition ${
          current === "overview" ? "bg-brand text-white" : "border border-line bg-surface text-muted hover:text-foreground"
        }`}
      >
        {copy.overview}
      </Link>
      <button
        ref={buttonRef}
        type="button"
        aria-label={copy.viewMenu}
        title={copy.viewMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          place();
          setOpen((value) => !value);
        }}
        className="grid size-10 place-items-center rounded-full border border-line bg-surface text-muted hover:bg-surface-muted hover:text-foreground"
      >
        <Eye className="size-4" aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              style={{ top: position.top, left: position.left }}
              className="fixed z-[70] w-48 rounded-xl border border-line bg-surface p-1 text-sm shadow-[var(--shadow-card)]"
            >
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  aria-current={current === item.id ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-start font-medium hover:bg-surface-muted ${
                    current === item.id ? "bg-brand/10 text-brand" : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>,
            document.body,
          )
        : null}
    </nav>
  );
}
