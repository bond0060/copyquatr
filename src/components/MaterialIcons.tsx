/** Quartr-style availability chips (MVP: visual only). */
export function MaterialIcons({
  transcript,
  slides,
  data,
}: {
  transcript: boolean;
  slides: boolean;
  data: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <span
        title="Transcript"
        className={`flex h-6 w-6 items-center justify-center rounded-md border border-surface-border text-[10px] font-semibold ${
          transcript ? "text-accent/90" : "text-muted/40"
        }`}
      >
        T
      </span>
      <span
        title="Slides / webcast"
        className={`flex h-6 w-6 items-center justify-center rounded-md border border-surface-border ${
          slides ? "text-accent/90" : "text-muted/40"
        }`}
      >
        <MonitorIcon />
      </span>
      <span
        title="Financial summary"
        className={`flex h-6 w-6 items-center justify-center rounded-md border border-surface-border ${
          data ? "text-accent/90" : "text-muted/40"
        }`}
      >
        <ChartIcon />
      </span>
    </span>
  );
}

function MonitorIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 5h16v11H4V5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 19h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 17V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 17V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18 17v-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M4 19h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
