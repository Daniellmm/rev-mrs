export function Signature({ text = "Rev. Stella", className = "" }: { text?: string; className?: string }) {
  return (
    <p aria-hidden="true" className={`font-signature text-5xl leading-none md:text-6xl ${className}`}>
      {text}
    </p>
  );
}
