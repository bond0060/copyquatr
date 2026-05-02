import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { COMPANY_CATALOG, getCompany, getNextCatalogEvent } from "@/data/catalog";
import { formatEventDate } from "@/lib/format";
import { CompanyLogo } from "@/components/CompanyLogo";
import { MarketBadge } from "@/components/MarketBadge";
import { loadNextEvents, type NextEventItem } from "@/services/nextEvents";

export function WatchlistNextEventsPanel({ followedIds }: { followedIds: string[] }) {
  const [rows, setRows] = useState<NextEventItem[]>([]);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await loadNextEvents();
        if (cancelled) return;
        setRows(payload.items);
        setGeneratedAt(payload.generatedAt);
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "failed");
          const fallbackRows = followedIds
            .map((id) => {
              const ev = getNextCatalogEvent(id);
              if (!ev) return null;
              const co = getCompany(id);
              const officialUrl = co?.irUrl ?? null;
              return {
                companyId: id,
                title: ev.title,
                period: ev.period,
                kind: ev.kind,
                date: ev.date,
                time: null,
                timezone: null,
                sourceType: "fallback_catalog",
                sourceUrl: officialUrl,
                officialUrl,
              } satisfies NextEventItem;
            })
            .filter(Boolean) as NextEventItem[];
          setRows(fallbackRows);
          setGeneratedAt(new Date().toISOString());
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [followedIds]);

  const followedRows = useMemo(() => {
    const byId = new Map(rows.map((r) => [r.companyId, r]));
    return followedIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .sort((a, b) => a.date.localeCompare(b.date)) as NextEventItem[];
  }, [followedIds, rows]);

  if (followedIds.length === 0) return null;

  if (err && rows.length === 0) {
    return (
      <section className="mb-8 rounded-2xl bg-surface-card p-4 text-sm text-muted ring-1 ring-white/[0.06]">
        <p className="font-medium text-white">Next events sync 未就绪</p>
        <p className="mt-2">
          先在项目根目录运行{" "}
          <code className="rounded bg-black/50 px-1.5 py-0.5 text-xs text-white">npm run sync:next-events</code>
        </p>
      </section>
    );
  }

  if (followedRows.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Next events</h2>
          <p className="text-sm text-muted">Auto-sync for followed companies</p>
        </div>
      </div>
      <div className="space-y-2">
        {followedRows.map((r) => {
          const company = COMPANY_CATALOG.find((c) => c.id === r.companyId);
          if (!company) return null;
          const officialHref = r.officialUrl ?? r.sourceUrl ?? company.irUrl ?? null;
          return (
            <div
              key={r.companyId}
              className="flex items-stretch gap-2 rounded-2xl bg-surface-card ring-1 ring-white/[0.06]"
            >
              <Link
                to={`/company/${r.companyId}`}
                className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 transition hover:bg-white/[0.03]"
              >
                <CompanyLogo letter={company.logoLetter} color={company.logoColor} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{company.name}</p>
                  <p className="truncate text-xs text-muted">{r.period}</p>
                  <p className="truncate text-xs text-muted">{r.title}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-white">{formatEventDate(r.date)}</p>
                  <p className="text-[11px] text-muted">{r.time ? `${r.time} ${r.timezone ?? ""}`.trim() : "TBD"}</p>
                  <div className="mt-1 flex justify-end">
                    <MarketBadge market={company.market} ticker={company.ticker} />
                  </div>
                </div>
              </Link>
              {officialHref ? (
                <a
                  href={officialHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex shrink-0 items-center border-l border-white/[0.06] px-3 text-xs font-semibold text-white hover:bg-white/[0.06]"
                >
                  IR
                  <span className="ml-0.5" aria-hidden>
                    ↗
                  </span>
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
      {generatedAt ? (
        <p className="mt-2 text-[11px] text-muted">
          synced at {new Date(generatedAt).toLocaleString("zh-CN")}
        </p>
      ) : null}
      {err ? (
        <p className="mt-1 text-[11px] text-muted">
          remote feed unavailable, using local fallback
        </p>
      ) : null}
    </section>
  );
}
