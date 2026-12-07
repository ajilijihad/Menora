import { headers } from "next/headers";

/** Pathname stamped by `src/proxy.ts` for server components. */
export async function requestPathname() {
  const headerList = await headers();
  return headerList.get("x-menor-pathname");
}
