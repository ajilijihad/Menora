import { CustomerThemeVars } from "@/components/customer/customer-theme-vars";
import { LoadingState } from "@/components/states/loading-state";
import { appearanceStyle } from "@/lib/menus/appearance";
import { resolveCustomerMenuAppearance } from "@/lib/orders/customer-menu-theme";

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

export async function CustomerLoading() {
  const appearance = await resolveCustomerMenuAppearance();

  return (
    <div
      data-customer-app=""
      className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] text-[var(--menu-primary)]"
      style={appearanceStyle(appearance)}
    >
      <CustomerThemeVars appearance={appearance} />
      <LoadingState fullscreen tone="menu" />
    </div>
  );
}
