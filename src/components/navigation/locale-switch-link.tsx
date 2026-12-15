"use client";

import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from "react";

type LocaleSwitchLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  children: ReactNode;
};

/**
 * Locale switches change `<html lang/dir>` inside `[locale]/layout`.
 * Soft App Router navigations between /ar and /en can leave the route loader stuck;
 * a full document navigation remounts the document cleanly.
 */
export function LocaleSwitchLink({ href, children, onClick, ...rest }: LocaleSwitchLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    window.location.assign(href);
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
