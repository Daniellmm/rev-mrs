/**
 * Shared by the desktop links and the mobile drawer. Each link is a pill; a red fill rises
 * from the bottom on hover or keyboard focus, and the current page's pill is filled
 * (NavActiveMarker). `isolate` keeps the -z-10 fills behind the label but inside the link.
 */
export const NAV_PILL =
  "group relative isolate rounded-full font-sans font-medium text-paper/85 transition-colors duration-300 hover:text-paper focus-visible:text-paper has-data-active:text-paper";

export const NAV_FILL =
  "pointer-events-none absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-full bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-reduce:transition-none";
