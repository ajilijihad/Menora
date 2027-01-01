export type RestorableDomainStatus = "pending" | "verified" | "active";

export function restoredDomainStatus(
  verifiedAt: string | null,
  previousStatus?: string | null,
): RestorableDomainStatus {
  if (previousStatus === "pending" || previousStatus === "verified" || previousStatus === "active") {
    if (previousStatus === "active" && !verifiedAt) {
      return "verified";
    }
    return previousStatus;
  }

  return verifiedAt ? "verified" : "pending";
}
