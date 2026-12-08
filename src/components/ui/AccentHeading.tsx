import type { RichHeading } from "@/content/types";

type HeadingTag = "h1" | "h2" | "h3" | "p";

/** Anton capitals, with `accent` parts set in Instrument Serif italic. */
export function AccentHeading({
  parts,
  as: Tag = "h2",
  className = "",
}: {
  parts: RichHeading;
  as?: HeadingTag;
  className?: string;
}) {
  return (
    <Tag className={`font-display uppercase text-balance break-words ${className}`}>
      {parts.map((part, index) =>
        part.accent ? (
          <em key={index} className="font-accent text-[1.1em] font-normal normal-case italic tracking-normal">
            {part.text}
          </em>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </Tag>
  );
}
