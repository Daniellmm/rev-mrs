/** Icons shared by the docked player and the "Now playing" sheet. All decorative. */

export function PlayIcon({ playing, className = "h-5 w-5" }: { playing: boolean; className?: string }) {
  return playing ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

/** A circular arrow with the number of seconds inside, turning back (-1) or forward (1). */
export function SkipIcon({ direction, seconds }: { direction: 1 | -1; seconds: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <g transform={direction === 1 ? "matrix(-1 0 0 1 24 0)" : undefined}>
        <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
        <path d="M4.5 3.5v3.7h3.7" />
      </g>
      <text x="12" y="15.2" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="currentColor" stroke="none" className="font-sans">
        {seconds}
      </text>
    </svg>
  );
}

/** Skip to the next message (1) or the previous one (-1). */
export function TrackIcon({ direction }: { direction: 1 | -1 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
      <g transform={direction === -1 ? "matrix(-1 0 0 1 24 0)" : undefined}>
        <path d="M5 6.2v11.6a1 1 0 0 0 1.5.86l8.9-5.8a1 1 0 0 0 0-1.72l-8.9-5.8A1 1 0 0 0 5 6.2Z" />
        <rect x="17" y="5.5" width="2.5" height="13" rx="1" />
      </g>
    </svg>
  );
}
