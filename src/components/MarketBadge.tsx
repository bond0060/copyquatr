import type { MarketCode } from "@/data/catalog";

const flag: Record<MarketCode, string> = {
  HK: "🇭🇰",
  US: "🇺🇸",
  CN: "🇨🇳",
};

export function MarketBadge({ market, ticker }: { market: MarketCode; ticker: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-surface-raised px-2 py-0.5 text-xs font-medium text-muted ring-1 ring-surface-border">
      <span aria-hidden>{flag[market]}</span>
      <span className="text-accent/90">{ticker}</span>
    </span>
  );
}
