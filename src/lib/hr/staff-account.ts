import { passwordChecks } from "@/lib/auth/schemas";

const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,39}$/;

export function normalizeStaffUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidStaffUsername(value: string): boolean {
  return usernamePattern.test(normalizeStaffUsername(value));
}

/** Deterministic auth email so staff can sign in with a username and no activation mail. */
export function staffAuthEmail(username: string): string {
  return `staff.${normalizeStaffUsername(username)}@staff.menora.app`;
}

export function staffPasswordError(value: unknown): "password_short" | "password_long" | "password_weak" | "password_common" | null {
  if (typeof value !== "string") return "password_short";
  if (value.length < 8) return "password_short";
  if (value.length > 72) return "password_long";
  const checks = passwordChecks(value);
  if (!checks.letter || !checks.number) return "password_weak";
  if (!checks.uncommon) return "password_common";
  return null;
}

export function isStaffLoginIdentifier(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.includes("@");
}
