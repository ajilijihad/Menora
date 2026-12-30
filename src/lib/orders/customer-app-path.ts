export function isCustomerAppPath(pathname: string) {
  return /^\/(en|ar)\/(account|menu)(?:\/|$)/.test(pathname);
}
