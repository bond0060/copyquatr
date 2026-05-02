const KEY = "copyquartr_watchlist_v1";

export function readWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return ["tencent", "alibaba"];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ["tencent", "alibaba"];
    return parsed.filter((x): x is string => typeof x === "string");
  } catch {
    return ["tencent", "alibaba"];
  }
}

export function writeWatchlist(ids: string[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids));
}
