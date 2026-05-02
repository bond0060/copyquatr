import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { COMPANY_CATALOG, type CompanyProfile } from "@/data/catalog";
import { useWatchlist } from "@/watchlist/WatchlistContext";
import { addDaysIso, parseIso, toIsoDate } from "@/lib/calendar";
import { relativeTimeShort } from "@/lib/time";
import { CompanyLogo } from "@/components/CompanyLogo";
import { MarketBadge } from "@/components/MarketBadge";
import { WatchlistNextEventsPanel } from "@/components/WatchlistNextEventsPanel";
import { BottomNav } from "@/components/layout/BottomNav";
import { IconBell, IconPlay, IconPlus, MiniChartIcon } from "@/components/icons";

type CalendarEventRow = {
  companyId: string;
  companyName: string;
  ticker: string;
  market: CompanyProfile["market"];
  logoLetter: string;
  logoColor: string;
  eventId: string;
  period: string;
  title: string;
  date: string;
  upcoming?: boolean;
};

type ActivityRow = {
  id: string;
  companyId: string;
  companyName: string;
  logoLetter: string;
  logoColor: string;
  headline: string;
  sub: string;
  date: string;
};

function todayIso(): string {
  return toIsoDate(new Date());
}

const weekdayShort = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const monthShort = new Intl.DateTimeFormat("en-GB", { month: "short" });

export function HomePage() {
  const { ids, add } = useWatchlist();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedIso, setSelectedIso] = useState<string>(() => todayIso());

  const followed = useMemo(
    () => ids.map((id) => COMPANY_CATALOG.find((c) => c.id === id)).filter(Boolean) as CompanyProfile[],
    [ids],
  );

  const calendarRows = useMemo(() => {
    const rows: CalendarEventRow[] = [];
    for (const c of followed) {
      for (const e of c.events) {
        rows.push({
          companyId: c.id,
          companyName: c.name,
          ticker: c.ticker,
          market: c.market,
          logoLetter: c.logoLetter,
          logoColor: c.logoColor,
          eventId: e.id,
          period: e.period,
          title: e.title,
          date: e.date,
          upcoming: e.upcoming,
        });
      }
    }
    rows.sort((a, b) => a.date.localeCompare(b.date));
    return rows;
  }, [followed]);

  const byDate = useMemo(() => {
    const m = new Map<string, CalendarEventRow[]>();
    for (const r of calendarRows) {
      const arr = m.get(r.date) ?? [];
      arr.push(r);
      m.set(r.date, arr);
    }
    return m;
  }, [calendarRows]);

  const today = todayIso();
  const dateStrip = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i <= 28; i++) {
      out.push(addDaysIso(today, i));
    }
    return out;
  }, [today]);

  const continueItems = useMemo(() => {
    const past = calendarRows
      .filter((r) => r.date < today)
      .sort((a, b) => b.date.localeCompare(a.date));
    const seen = new Set<string>();
    const uniq: CalendarEventRow[] = [];
    for (const r of past) {
      const k = `${r.companyId}-${r.period}`;
      if (seen.has(k)) continue;
      seen.add(k);
      uniq.push(r);
      if (uniq.length >= 6) break;
    }
    return uniq.slice(0, 4);
  }, [calendarRows, today]);

  const activities = useMemo(() => {
    const rows: ActivityRow[] = [];
    for (const c of followed) {
      for (const d of c.documents) {
        rows.push({
          id: `${c.id}-${d.id}`,
          companyId: c.id,
          companyName: c.name,
          logoLetter: c.logoLetter,
          logoColor: c.logoColor,
          headline: c.name,
          sub: `${d.title} — ${d.period}`,
          date: d.date,
        });
      }
    }
    rows.sort((a, b) => b.date.localeCompare(a.date));
    return rows.slice(0, 10);
  }, [followed]);

  const selectedRows = (byDate.get(selectedIso) ?? [])
    .slice()
    .sort((a, b) => a.companyName.localeCompare(b.companyName));

  const addable = COMPANY_CATALOG.filter((c) => !ids.includes(c.id));

  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col px-4 pb-32 pt-3">
      <header className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Home</h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-card hover:text-white"
            aria-label="Add company"
            title="Add company"
          >
            <IconPlus />
          </button>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-card hover:text-white"
            aria-label="Notifications"
            title="Notifications"
          >
            <IconBell />
          </button>
        </div>
      </header>

      <WatchlistNextEventsPanel followedIds={ids} />

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-white">Continue listening</h2>
        {continueItems.length === 0 ? (
          <p className="rounded-2xl bg-surface-card px-4 py-6 text-sm text-muted">
            Follow companies to see recent calls here.
          </p>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
            {continueItems.map((r) => (
              <Link
                key={`${r.companyId}-${r.eventId}`}
                to={`/company/${r.companyId}`}
                className="flex min-w-[min(280px,calc(100vw-2.5rem))] shrink-0 snap-start items-center gap-3 rounded-2xl bg-surface-card px-4 py-3 ring-1 ring-white/[0.06] transition hover:ring-white/15"
              >
                <CompanyLogo letter={r.logoLetter} color={r.logoColor} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{r.companyName}</p>
                  <p className="truncate text-sm text-muted">{r.title}</p>
                </div>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-sm"
                  aria-hidden
                >
                  <IconPlay />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <div className="mb-3">
          <h2 className="text-lg font-semibold text-white">Calendar</h2>
          <p className="text-sm text-muted">Followed companies</p>
        </div>
        {followed.length === 0 ? (
          <p className="rounded-2xl bg-surface-card px-4 py-5 text-sm text-muted ring-1 ring-white/[0.06]">
            Add companies to populate your calendar strip.
          </p>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-2 pl-0.5 pt-0.5 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
            {dateStrip.map((iso) => {
              const dayEvents = byDate.get(iso) ?? [];
              const count = dayEvents.length;
              const companies = uniqCompanies(dayEvents);
              const selected = selectedIso === iso;
              const isToday = iso === today;
              const d = parseIso(iso);
              const dayNum = d.getDate();
              const line2 = isToday ? "Today" : `${weekdayShort.format(d)} ${monthShort.format(d)}`;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedIso(iso)}
                  className={`flex min-w-[5.25rem] shrink-0 snap-start flex-col items-center rounded-2xl px-2.5 py-3 text-center shadow-sm ring-1 transition ${
                    selected
                      ? "bg-white text-black ring-white"
                      : "bg-surface-card text-white ring-white/[0.06] hover:ring-white/12"
                  }`}
                >
                  <span className={`text-2xl font-semibold leading-none ${selected ? "text-black" : "text-white"}`}>
                    {dayNum}
                  </span>
                  <span
                    className={`mt-1.5 text-[11px] font-medium leading-tight ${
                      selected ? "text-black/50" : "text-muted"
                    }`}
                  >
                    {line2}
                  </span>
                  {count > 0 ? (
                    <span
                      className={`mt-2 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        selected ? "bg-black/10 text-black" : "bg-white/10 text-white"
                      }`}
                    >
                      {count}
                    </span>
                  ) : (
                    <span className="mt-2 h-5" aria-hidden />
                  )}
                  <div className="mt-2 flex justify-center pl-1">
                    <LogoStack companies={companies} selected={selected} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="mb-6">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">Latest activities</h2>
          <span className="text-sm font-medium text-muted">See all</span>
        </div>
        {activities.length === 0 ? (
          <p className="rounded-2xl bg-surface-card px-4 py-5 text-sm text-muted ring-1 ring-white/[0.06]">
            No document activity in the demo set.
          </p>
        ) : (
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/[0.06]">
            {activities.map((a) => (
              <Link
                key={a.id}
                to={`/company/${a.companyId}`}
                className="flex items-center gap-3 px-3 py-3.5 transition hover:bg-white/[0.03]"
              >
                <div className="relative shrink-0">
                  <CompanyLogo letter={a.logoLetter} color={a.logoColor} size="md" />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-surface-card ring-2 ring-surface-card">
                    <MiniChartIcon />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{a.headline}</p>
                  <p className="truncate text-sm text-muted">{a.sub}</p>
                </div>
                <span className="shrink-0 text-xs font-medium tabular-nums text-muted">
                  {relativeTimeShort(a.date)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {followed.length > 0 && selectedRows.length > 0 ? (
        <section className="mb-8">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">On selected day</h2>
          <ul className="space-y-2">
            {selectedRows.map((r) => (
              <li key={`${r.companyId}-${r.eventId}`}>
                <Link
                  to={`/company/${r.companyId}`}
                  className="flex items-center gap-3 rounded-2xl bg-surface-card px-3 py-3 ring-1 ring-white/[0.06] transition hover:ring-white/12"
                >
                  <CompanyLogo letter={r.logoLetter} color={r.logoColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{r.companyName}</p>
                    <p className="text-xs text-muted">
                      {r.title} · {r.period}
                    </p>
                  </div>
                  <span className="text-muted">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {pickerOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-title"
            className="w-full max-w-lg rounded-3xl bg-surface-raised p-5 ring-1 ring-white/[0.08]"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="add-title" className="text-lg font-semibold text-white">
                Add company
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded-full px-3 py-1 text-sm text-muted hover:bg-surface-card hover:text-white"
              >
                Close
              </button>
            </div>
            {addable.length === 0 ? (
              <p className="text-sm text-muted">All sample companies are already in your list.</p>
            ) : (
              <ul className="max-h-[50vh] space-y-2 overflow-y-auto pr-1">
                {addable.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        add(c.id);
                        setPickerOpen(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl bg-surface-card p-3 text-left ring-1 ring-white/[0.06] transition hover:ring-white/12"
                    >
                      <CompanyLogo letter={c.logoLetter} color={c.logoColor} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white">{c.name}</p>
                        <MarketBadge market={c.market} ticker={c.ticker} />
                      </div>
                      <span className="text-sm font-semibold text-white">+</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-muted">
              Unfollow from a company&apos;s profile. Demo data only.
            </p>
          </div>
        </div>
      ) : null}

      <BottomNav />
    </div>
  );
}

function uniqCompanies(rows: CalendarEventRow[]): Pick<
  CalendarEventRow,
  "companyId" | "logoLetter" | "logoColor"
>[] {
  const m = new Map<string, Pick<CalendarEventRow, "companyId" | "logoLetter" | "logoColor">>();
  for (const r of rows) {
    if (!m.has(r.companyId)) {
      m.set(r.companyId, {
        companyId: r.companyId,
        logoLetter: r.logoLetter,
        logoColor: r.logoColor,
      });
    }
  }
  return [...m.values()].slice(0, 4);
}

function LogoStack({
  companies,
  selected,
}: {
  companies: Pick<CalendarEventRow, "companyId" | "logoLetter" | "logoColor">[];
  selected: boolean;
}) {
  if (companies.length === 0) {
    return <div className="h-7 w-10" aria-hidden />;
  }
  return (
    <div className="flex items-center justify-center pr-1">
      {companies.map((c, i) => (
        <div
          key={c.companyId}
          className={i === 0 ? "" : "-ml-2.5"}
          style={{ zIndex: companies.length - i }}
        >
          <div
            className={
              selected
                ? "ring-2 ring-white"
                : "ring-2 ring-[#1C1C1E]"
            }
            style={{ borderRadius: 10 }}
          >
            <CompanyLogo letter={c.logoLetter} color={c.logoColor} size="xs" />
          </div>
        </div>
      ))}
    </div>
  );
}

