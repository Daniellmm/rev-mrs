import { anton, instrumentSerif } from "@/app/fonts";
import { siteUi } from "@/content/ui";

/**
 * The REV. Stella wordmark in the site's own fonts. The site's `Wordmark` relies on its
 * Tailwind theme, which the dashboard doesn't load, so this sets the fonts directly.
 */
export function DashboardWordmark({ size }: { size: number }) {
  return (
    <span
      className={anton.className}
      style={{
        display: "inline-block",
        maxWidth: "none",
        overflow: "visible",
        fontSize: size,
        lineHeight: 1,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: "inherit",
      }}
    >
      {siteUi.wordmark.caps}{" "}
      <em
        className={instrumentSerif.className}
        style={{ display: "inline", fontSize: "1.05em", fontStyle: "italic", textTransform: "none" }}
      >
        {siteUi.wordmark.accent}
      </em>
    </span>
  );
}

/** On the login screen. */
export function Logo() {
  return <DashboardWordmark size={56} />;
}
