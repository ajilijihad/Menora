"use client";

import { Menu } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { clearDashboardAppearance } from "@/lib/dashboard/appearance";

import { SidebarCollapseProvider, useSidebarCollapse } from "./sidebar-collapse";

type DashboardFrameProps = {
  menuLabel: string;
  sidebar: ReactNode;
  topbar: ReactNode;
  children: ReactNode;
};

export function DashboardFrame({ menuLabel, sidebar, topbar, children }: DashboardFrameProps) {
  return (
    <SidebarCollapseProvider>
      <DashboardFrameInner menuLabel={menuLabel} sidebar={sidebar} topbar={topbar}>
        {children}
      </DashboardFrameInner>
    </SidebarCollapseProvider>
  );
}

function DashboardFrameInner({ menuLabel, sidebar, topbar, children }: DashboardFrameProps) {
  const [open, setOpen] = useState(false);
  const { collapsed } = useSidebarCollapse();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    return () => {
      clearDashboardAppearance();
    };
  }, []);

  return (
    <div data-dashboard="" className="h-dvh overflow-hidden bg-background text-foreground">
      {open ? (
        <button
          type="button"
          aria-label={menuLabel}
          className="fixed inset-0 z-30 bg-slate-950/45 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <div
        className={`h-full lg:grid ${
          collapsed
            ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]"
            : "lg:grid-cols-[260px_minmax(0,1fr)]"
        }`}
      >
        {/*
          Below lg the sidebar is an off-canvas drawer anchored to the inline start edge
          (left in LTR, right in RTL) that slides in with a transform. `invisible` keeps
          the closed drawer out of the tab order and the accessibility tree.
        */}
        <div
          className={`fixed inset-y-0 start-0 z-40 h-dvh w-[260px] max-w-[85vw] overflow-hidden shadow-2xl transition-[transform,visibility] duration-200 ease-out motion-reduce:transition-none lg:visible lg:static lg:z-auto lg:block lg:h-full lg:min-h-0 lg:w-auto lg:max-w-none lg:translate-x-0 lg:rtl:translate-x-0 lg:overflow-hidden lg:shadow-none ${
            open ? "visible translate-x-0" : "invisible max-lg:-translate-x-full max-lg:rtl:translate-x-full"
          }`}
          onClick={(event) => {
            const target = event.target as HTMLElement | null;
            if (target?.closest("a,button")) setOpen(false);
          }}
        >
          {sidebar}
        </div>
        <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
          <header className="relative z-20 flex shrink-0 items-center gap-2 overflow-visible border-b border-line bg-background/90 px-3 py-2.5 backdrop-blur-md sm:gap-3 sm:px-6 sm:py-3 lg:px-6">
            <button
              type="button"
              aria-label={menuLabel}
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-foreground lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <div className="min-w-0 flex-1">{topbar}</div>
          </header>
          <div data-dashboard-content="" className="relative min-h-0 flex-1 overflow-hidden">
            <div className="scrollbar-brand absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
