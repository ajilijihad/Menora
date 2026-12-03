"use client";

import { useCallback, useSyncExternalStore, type ReactNode } from "react";

const STORAGE_KEY = "menor-dashboard-sidebar-collapsed";
const CHANGE_EVENT = "menor-sidebar-collapse";

type SidebarCollapseContextValue = {
  collapsed: boolean;
  toggle: () => void;
  setCollapsed: (value: boolean) => void;
};

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeCollapsed(value: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // Ignore storage access failures.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
  };
}

function getServerSnapshot() {
  // Always expanded during SSR + hydration so markup matches.
  return false;
}

export function useSidebarCollapse(): SidebarCollapseContextValue {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, getServerSnapshot);

  const setCollapsed = useCallback((value: boolean) => {
    writeCollapsed(value);
  }, []);

  const toggle = useCallback(() => {
    writeCollapsed(!readCollapsed());
  }, []);

  return { collapsed, toggle, setCollapsed };
}

/** Kept for layout compatibility; state lives in localStorage + useSyncExternalStore. */
export function SidebarCollapseProvider({ children }: { children: ReactNode }) {
  return children;
}
