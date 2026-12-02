import type { AccountKind } from "./account-kind";

export function signUpOptions(
  fullName: string,
  emailRedirectTo: string,
  accountKind: AccountKind = "business",
) {
  return {
    data: {
      full_name: fullName,
      account_kind: accountKind,
    },
    emailRedirectTo,
  };
}

export function profileUpdatePayload(fullName: string) {
  return { full_name: fullName };
}
