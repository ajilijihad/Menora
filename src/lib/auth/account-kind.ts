export const accountKinds = ["customer", "business"] as const;
export type AccountKind = (typeof accountKinds)[number];

export function parseAccountKind(value: unknown): AccountKind {
  return value === "customer" ? "customer" : "business";
}

/** Public menu ordering / customer account surfaces — staff & owners are not customers. */
export function isCustomerAccount(accountKind: string | null | undefined): boolean {
  return accountKind === "customer";
}

export function postAuthPath(
  locale: string,
  kind: AccountKind,
  next: string | null,
): string {
  if (next) {
    const path = next.split("?")[0] ?? "";
    const rest = path.replace(new RegExp(`^/${locale}`), "") || "/";
    const blockedForCustomer =
      rest === "/dashboard"
      || rest.startsWith("/dashboard/")
      || rest === "/admin"
      || rest.startsWith("/admin/");
    if (kind === "customer" && blockedForCustomer) {
      return `/${locale}/account`;
    }
    return next;
  }

  return kind === "customer" ? `/${locale}/account` : `/${locale}/dashboard`;
}
