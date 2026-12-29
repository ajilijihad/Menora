import { CustomerThemeVars } from "@/components/customer/customer-theme-vars";
import { LoadingState } from "@/components/states/loading-state";
import { appearanceStyle } from "@/lib/menus/appearance";
import { resolveCustomerMenuAppearance } from "@/lib/orders/customer-menu-theme";

export default async function AccountLoading() {
  const appearance = await resolveCustomerMenuAppearance();

  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] text-[var(--menu-text)]"
      style={appearanceStyle(appearance)}
    >
      <CustomerThemeVars appearance={appearance} />
      <LoadingState fullscreen />
    </div>
  );
}
