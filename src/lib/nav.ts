/** True when `pathname` is the page for `href` or a page nested under it. Home only matches "/". */
export function isActivePath(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  return href !== "/" && pathname.startsWith(`${href}/`);
}
