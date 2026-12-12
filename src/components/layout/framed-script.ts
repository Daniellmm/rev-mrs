/** Set on <html> when the site is shown inside a frame, such as the dashboard's Live Preview. */
export const FRAMED_ATTRIBUTE = "data-framed";

/**
 * Inline in <head>, so it runs before the first paint: framed pages skip the page-transition
 * curtain, which would otherwise cover the Live Preview each time it reloads. Same rule as
 * `isFramed` in ./framed, which the layout can't import because that module holds a client hook.
 */
export const markFramedScript = `(function(){var framed;try{framed=window.self!==window.top}catch(e){framed=true}if(framed)document.documentElement.setAttribute("${FRAMED_ATTRIBUTE}","")})()`;
