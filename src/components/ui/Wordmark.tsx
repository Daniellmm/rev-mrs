const DEFAULT_WORDMARK = { caps: "REV.", accent: "Stella" };

/** "REV." in Anton followed by "Stella" in Instrument Serif italic. */
export function Wordmark({
  size,
  as: Tag = "span",
  wordmark = DEFAULT_WORDMARK,
  className = "",
}: {
  size: "nav" | "giant";
  as?: "span" | "p";
  wordmark?: { caps: string; accent: string };
  className?: string;
}) {
  const sizing =
    size === "nav"
      ? "text-2xl leading-none"
      : "block text-[clamp(5rem,24vw,26rem)] leading-[0.8] tracking-[-0.01em] whitespace-nowrap";
  return (
    <Tag className={`font-display uppercase ${sizing} ${className}`}>
      {wordmark.caps}{" "}
      <em className="font-accent text-[1.05em] font-normal normal-case italic">{wordmark.accent}</em>
    </Tag>
  );
}
