/**
 * Shared by the desktop links and the mobile drawer. Each link is a pill that clips a red
 * liquid (`.nav-liquid` in globals.css) rising from the bottom on hover or keyboard focus;
 * the current page's pill is filled flat (NavActiveMarker). `isolate` keeps the -z fills
 * behind the label but inside the link.
 */
export const NAV_PILL =
  "group relative isolate overflow-clip rounded-full font-sans font-medium text-paper/85 transition-colors duration-300 hover:text-paper focus-visible:text-paper has-data-active:text-paper";

export const NAV_LIQUID = "nav-liquid";
