import { LoadingState } from "@/components/states/loading-state";

export function CustomerLoadingFallback() {
  return (
    <div
      data-customer-app=""
      className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg,#f6f3ea)] text-[var(--menu-primary,#3f6b4a)]"
    >
      <LoadingState fullscreen tone="menu" />
    </div>
  );
}

/** Loading state that stays inside the customer shell so the bottom nav remains visible. */
export function CustomerPageLoading() {
  return (
    <div className="relative flex min-h-[40vh] flex-1" aria-busy="true">
      <LoadingState fill tone="menu" />
    </div>
  );
}
