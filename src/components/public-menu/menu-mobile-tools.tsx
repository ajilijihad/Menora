"use client";

import { Info, Menu, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { MenuInfoDialog } from "./menu-info-dialog";
import { hasMenuInfo, type ThemeProps } from "./theme-parts";

export function MenuMobileBurger({
  menu,
  locale,
  copy,
  language,
  onSearch,
  buttonClassName,
  menuClassName,
  itemClassName,
}: {
  menu: ThemeProps["menu"];
  locale: ThemeProps["locale"];
  copy: ThemeProps["copy"];
  language: ThemeProps["language"];
  onSearch: () => void;
  buttonClassName: string;
  menuClassName: string;
  itemClassName: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const showInfo = hasMenuInfo(menu);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={open ? copy.closeMenu : copy.openMenu}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className={buttonClassName}
      >
        <Menu className="size-4" aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" className={menuClassName}>
          <button
            type="button"
            role="menuitem"
            className={itemClassName}
            onClick={() => {
              setOpen(false);
              onSearch();
            }}
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            {copy.searchLabel}
          </button>
          {showInfo ? (
            <button
              type="button"
              role="menuitem"
              className={itemClassName}
              onClick={() => {
                setOpen(false);
                dialogRef.current?.showModal();
              }}
            >
              <Info className="size-4 shrink-0" aria-hidden="true" />
              {copy.openInfo}
            </button>
          ) : null}
          {language ? (
            <div role="menuitem" className={itemClassName} onClick={() => setOpen(false)}>
              {language}
            </div>
          ) : null}
        </div>
      ) : null}
      {showInfo ? (
        <MenuInfoDialog
          menu={menu}
          locale={locale}
          copy={copy}
          dialogRef={dialogRef}
          titleId={titleId}
        />
      ) : null}
    </div>
  );
}
