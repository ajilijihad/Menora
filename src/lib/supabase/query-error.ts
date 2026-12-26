/** Turns a Supabase error object into an Error so the page can show its retry screen. */
export function throwQueryError(error: unknown): never {
  if (error instanceof Error) throw error;

  if (error && typeof error === "object" && "message" in error && typeof error.message === "string" && error.message) {
    const details = "details" in error && typeof error.details === "string" ? error.details.trim() : "";
    throw new Error(details ? `${error.message} ${details}` : error.message);
  }

  throw new Error("The database request failed.");
}
