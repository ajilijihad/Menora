export function isCustomerAppPath(pathname: string) {
  return /^\/(en|ar|fr)\/(account|menu)(?:\/|$)/.test(pathname);
}
