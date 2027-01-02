/** True when the request carries a Supabase auth cookie, including chunked tokens. */
export function hasSupabaseAuthCookie(
  cookies: Iterable<{ name: string } | string>,
): boolean {
  for (const cookie of cookies) {
    const name = typeof cookie === "string" ? cookie : cookie.name;
    if (name.startsWith("sb-") && (name.includes("auth-token") || name.includes("access-token"))) {
      return true;
    }
  }
  return false;
}
