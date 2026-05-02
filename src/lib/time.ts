/** Short relative labels (Quartr-style: 22h, 1d). */
export function relativeTimeShort(iso: string): string {
  const then = new Date(iso + "T12:00:00").getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - then);
  const m = Math.floor(diffMs / 60000);
  const h = Math.floor(diffMs / 3600000);
  const d = Math.floor(diffMs / 86400000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  if (h < 24) return `${h}h`;
  if (d < 7) return `${d}d`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w`;
  return `${Math.floor(d / 30)}mo`;
}
