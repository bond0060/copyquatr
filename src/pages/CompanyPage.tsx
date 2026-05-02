import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { getCompany, type CompanyDocument, type CompanyEvent } from "@/data/catalog";
import { useWatchlist } from "@/watchlist/WatchlistContext";
import { formatEventDate } from "@/lib/format";
import { CompanyLogo } from "@/components/CompanyLogo";
import { MarketBadge } from "@/components/MarketBadge";
import { MaterialIcons } from "@/components/MaterialIcons";
import { TencentOfficialIngestPanel } from "@/components/TencentOfficialIngestPanel";

type Tab = "events" | "documents";

const docCategoryLabel: Record<CompanyDocument["category"], string> = {
  earnings_release: "Earnings release",
  interim_report: "Interim report",
  annual_report: "Annual report",
  slides: "Slides",
  press: "Press",
};

export function CompanyPage() {
  const { id } = useParams();
  const company = id ? getCompany(id) : undefined;
  const { has, add, remove } = useWatchlist();
  const [tab, setTab] = useState<Tab>("events");
  const [docFilter, setDocFilter] = useState<CompanyDocument["category"] | "all">("all");

  const docCounts = useMemo(() => {
    if (!company) return new Map<CompanyDocument["category"], number>();
    const m = new Map<CompanyDocument["category"], number>();
    for (const d of company.documents) {
      m.set(d.category, (m.get(d.category) ?? 0) + 1);
    }
    return m;
  }, [company]);

  const filteredDocs = useMemo(() => {
    if (!company) return [];
    if (docFilter === "all") return company.documents;
    return company.documents.filter((d) => d.category === docFilter);
  }, [company, docFilter]);

  const eventsByYear = useMemo(() => {
    if (!company) return new Map<number, CompanyEvent[]>();
    const map = new Map<number, CompanyEvent[]>();
    const sorted = [...company.events]
      .filter((e) => !e.upcoming)
      .sort((a, b) => b.date.localeCompare(a.date));
    for (const e of sorted) {
      const y = Number(e.date.slice(0, 4));
      const arr = map.get(y) ?? [];
      arr.push(e);
      map.set(y, arr);
    }
    return map;
  }, [company]);

  const docsByYear = useMemo(() => {
    const map = new Map<number, CompanyDocument[]>();
    const sorted = [...filteredDocs].sort((a, b) => b.date.localeCompare(a.date));
    for (const d of sorted) {
      const y = Number(d.date.slice(0, 4));
      const arr = map.get(y) ?? [];
      arr.push(d);
      map.set(y, arr);
    }
    return map;
  }, [filteredDocs]);

  if (!id || !company) {
    return <Navigate to="/" replace />;
  }

  const following = has(company.id);
  const upcoming = company.events.filter((e) => e.upcoming);
  const pastYears = [...eventsByYear.keys()].sort((a, b) => b - a);

  return (
    <div className="mx-auto min-h-full max-w-lg px-4 pb-16 pt-3">
      <div className="mb-4 flex items-center gap-2">
        <Link
          to="/"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted ring-1 ring-surface-border hover:bg-surface-card hover:text-accent"
          aria-label="Back"
        >
          ←
        </Link>
        <div className="flex-1" />
        <button
          type="button"
          className="rounded-full p-2 text-muted ring-1 ring-surface-border hover:bg-surface-card hover:text-accent"
          aria-label="Share"
          title="Share (demo)"
        >
          ↗
        </button>
      </div>

      <header className="mb-5 flex gap-4">
        <CompanyLogo letter={company.logoLetter} color={company.logoColor} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight text-accent">{company.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <MarketBadge market={company.market} ticker={company.ticker} />
            {following ? (
              <button
                type="button"
                onClick={() => remove(company.id)}
                className="rounded-full bg-surface-card px-3 py-1 text-xs font-semibold text-accent ring-1 ring-surface-border hover:bg-surface-raised"
              >
                Following
              </button>
            ) : (
              <button
                type="button"
                onClick={() => add(company.id)}
                className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-surface hover:bg-white"
              >
                Follow
              </button>
            )}
          </div>
          {company.irUrl ? (
            <p className="mt-3">
              <a
                href={company.irUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-muted underline decoration-white/20 underline-offset-2 hover:text-accent hover:decoration-accent/50"
              >
                投资者关系（官网）↗
              </a>
            </p>
          ) : null}
        </div>
      </header>

      <div className="mb-4 flex gap-5 overflow-x-auto border-b border-surface-border pb-0 text-sm font-medium [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {(
          [
            ["events", "Events"],
            ["documents", "Documents"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`relative shrink-0 pb-3 transition ${
              tab === key ? "text-accent" : "text-muted hover:text-accent/80"
            }`}
          >
            {label}
            {tab === key ? (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-accent" />
            ) : null}
          </button>
        ))}
      </div>

      {tab === "events" ? (
        <div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 rounded-full bg-surface-card px-3 py-1.5 text-xs font-semibold text-accent ring-1 ring-surface-border">
              Earnings call
              <span className="ml-1.5 rounded-md bg-surface-raised px-1.5 py-0.5 text-[10px] text-muted">
                {company.events.filter((e) => e.kind === "earnings_call").length}
              </span>
            </span>
          </div>

          {company.id === "tencent" ? <TencentOfficialIngestPanel /> : null}

          {upcoming.length > 0 ? (
            <section className="mb-8">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Upcoming</h2>
              <ul className="space-y-2">
                {upcoming.map((e) => {
                  const href = e.officialUrl ?? company.irUrl;
                  return (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 rounded-2xl bg-surface-card p-3 ring-1 ring-surface-border"
                  >
                    <CompanyLogo letter={company.logoLetter} color={company.logoColor} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-accent">{e.period}</p>
                      <p className="text-xs text-muted">{e.title}</p>
                      <div className="mt-2">
                        <MaterialIcons
                          transcript={e.hasTranscript}
                          slides={e.hasSlides}
                          data={e.hasData}
                        />
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-accent">{formatEventDate(e.date)}</p>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex h-9 min-w-[4.5rem] items-center justify-center rounded-full bg-surface-raised px-2 text-xs font-semibold text-accent ring-1 ring-surface-border hover:bg-surface-card"
                        >
                          IR ↗
                        </a>
                      ) : (
                        <span className="mt-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-raised text-muted ring-1 ring-surface-border">
                          ↗
                        </span>
                      )}
                    </div>
                  </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {pastYears.map((year) => (
            <section key={year} className="mb-8">
              <h2 className="mb-2 text-lg font-semibold text-accent">{year}</h2>
              <ul className="space-y-2">
                {(eventsByYear.get(year) ?? []).map((e) => {
                  const href = e.officialUrl ?? company.irUrl;
                  return (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 rounded-2xl bg-surface-card p-3 ring-1 ring-surface-border"
                  >
                    <CompanyLogo letter={company.logoLetter} color={company.logoColor} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-accent">{e.period}</p>
                      <p className="text-xs text-muted">{e.title}</p>
                      <div className="mt-2">
                        <MaterialIcons
                          transcript={e.hasTranscript}
                          slides={e.hasSlides}
                          data={e.hasData}
                        />
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-accent">{formatEventDate(e.date)}</p>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex h-9 min-w-[4.5rem] items-center justify-center rounded-full bg-surface-raised px-2 text-xs font-semibold text-accent ring-1 ring-surface-border hover:bg-surface-card"
                        >
                          IR ↗
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="mt-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-surface hover:bg-white"
                          title="Play (demo)"
                          aria-label="Play recording"
                        >
                          ▶
                        </button>
                      )}
                    </div>
                  </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setDocFilter("all")}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-surface-border transition ${
                docFilter === "all" ? "bg-surface-raised text-accent" : "text-muted hover:text-accent"
              }`}
            >
              All
            </button>
            {(Object.keys(docCategoryLabel) as CompanyDocument["category"][]).map((cat) => {
              const n = docCounts.get(cat) ?? 0;
              if (n === 0) return null;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDocFilter(cat)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-surface-border transition ${
                    docFilter === cat ? "bg-surface-raised text-accent" : "text-muted hover:text-accent"
                  }`}
                >
                  {docCategoryLabel[cat]}
                  <span className="ml-1.5 rounded-md bg-surface-raised px-1.5 py-0.5 text-[10px] text-muted">
                    {n}
                  </span>
                </button>
              );
            })}
          </div>

          {[...docsByYear.keys()]
            .sort((a, b) => b - a)
            .map((year) => (
              <section key={year} className="mb-8">
                <h2 className="mb-2 text-lg font-semibold text-accent">{year}</h2>
                <ul className="space-y-2">
                  {(docsByYear.get(year) ?? []).map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-surface-card px-4 py-3 ring-1 ring-surface-border"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-accent">{d.title}</p>
                        <p className="text-sm text-muted">{d.period}</p>
                      </div>
                      <p className="shrink-0 text-xs font-medium text-muted">{formatEventDate(d.date)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
