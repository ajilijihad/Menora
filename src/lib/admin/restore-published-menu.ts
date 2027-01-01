export function wasPublishedBeforeSuspend(beforeData: unknown): boolean {
  if (!beforeData || typeof beforeData !== "object" || Array.isArray(beforeData)) {
    return false;
  }

  return (beforeData as { is_published?: unknown }).is_published === true;
}
