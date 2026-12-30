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
