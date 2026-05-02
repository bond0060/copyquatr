export type MarketCode = "HK" | "US" | "CN";

export type EventKind = "earnings_call" | "release";

export interface CompanyEvent {
  id: string;
  title: string;
  period: string;
  date: string;
  kind: EventKind;
  upcoming?: boolean;
  /** Per-event official page (webcast / results) when known; else use company `irUrl`. */
  officialUrl?: string;
  hasTranscript: boolean;
  hasSlides: boolean;
  hasData: boolean;
}

export interface CompanyDocument {
  id: string;
  title: string;
  period: string;
  date: string;
  category: "earnings_release" | "interim_report" | "annual_report" | "slides" | "press";
}

export interface CompanyProfile {
  id: string;
  name: string;
  ticker: string;
  market: MarketCode;
  logoLetter: string;
  logoColor: string;
  /** Default investor relations / results hub for official link-out. */
  irUrl?: string;
  events: CompanyEvent[];
  documents: CompanyDocument[];
}

export const COMPANY_CATALOG: CompanyProfile[] = [
  {
    id: "tencent",
    name: "Tencent",
    ticker: "700",
    market: "HK",
    logoLetter: "T",
    logoColor: "#1E6FF4",
    irUrl: "https://www.tencent.com/en-us/investors.html",
    events: [
      {
        id: "t-upcoming",
        title: "Earnings call",
        period: "Q1 2026",
        date: "2026-05-13",
        kind: "earnings_call",
        upcoming: true,
        hasTranscript: false,
        hasSlides: false,
        hasData: false,
      },
      {
        id: "t-1",
        title: "Earnings call",
        period: "Q4 2025",
        date: "2026-03-18",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: true,
      },
      {
        id: "t-2",
        title: "Earnings call",
        period: "Q3 2025",
        date: "2025-11-13",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: true,
      },
      {
        id: "t-3",
        title: "Earnings call",
        period: "Q2 2025",
        date: "2025-08-14",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: true,
      },
    ],
    documents: [
      { id: "td1", title: "Earnings release", period: "Q4 2025", date: "2026-03-18", category: "earnings_release" },
      { id: "td2", title: "Slides", period: "Q4 2025", date: "2026-03-18", category: "slides" },
      { id: "td3", title: "Annual report", period: "FY 2024", date: "2025-04-02", category: "annual_report" },
      { id: "td4", title: "Earnings release", period: "Q3 2025", date: "2025-11-13", category: "earnings_release" },
      { id: "td5", title: "Interim report", period: "H1 2025", date: "2025-08-15", category: "interim_report" },
    ],
  },
  {
    id: "alibaba",
    name: "Alibaba",
    ticker: "9988",
    market: "HK",
    logoLetter: "A",
    logoColor: "#FF6A00",
    irUrl: "https://www.alibabagroup.com/en/ir",
    events: [
      {
        id: "a-up",
        title: "Earnings call",
        period: "Q4 FY2025",
        date: "2026-05-15",
        kind: "earnings_call",
        upcoming: true,
        hasTranscript: false,
        hasSlides: false,
        hasData: false,
      },
      {
        id: "a-1",
        title: "Earnings call",
        period: "Q3 FY2025",
        date: "2026-02-20",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: true,
      },
      {
        id: "a-2",
        title: "Earnings call",
        period: "Q2 FY2025",
        date: "2025-11-21",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: false,
      },
    ],
    documents: [
      { id: "ad1", title: "Earnings release", period: "Q3 FY2025", date: "2026-02-20", category: "earnings_release" },
      { id: "ad2", title: "Slides", period: "Q3 FY2025", date: "2026-02-20", category: "slides" },
      { id: "ad3", title: "Press", period: "Strategic update", date: "2025-12-01", category: "press" },
    ],
  },
  {
    id: "apple",
    name: "Apple",
    ticker: "AAPL",
    market: "US",
    logoLetter: "A",
    logoColor: "#000000",
    irUrl: "https://www.apple.com/investor/",
    events: [
      {
        id: "ap-up",
        title: "Earnings call",
        period: "Q3 FY2026",
        date: "2026-07-30",
        kind: "earnings_call",
        upcoming: true,
        hasTranscript: false,
        hasSlides: false,
        hasData: false,
      },
      {
        id: "ap-1",
        title: "Earnings call",
        period: "Q1 FY2026",
        date: "2026-01-29",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: true,
      },
      {
        id: "ap-2",
        title: "Earnings call",
        period: "Q4 FY2025",
        date: "2025-10-30",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: true,
        hasData: true,
      },
    ],
    documents: [
      { id: "apd1", title: "Earnings release", period: "Q1 FY2026", date: "2026-01-29", category: "earnings_release" },
      { id: "apd2", title: "Slides", period: "Q1 FY2026", date: "2026-01-29", category: "slides" },
      { id: "apd3", title: "Annual report", period: "FY 2025", date: "2025-10-31", category: "annual_report" },
    ],
  },
  {
    id: "china_gold_intl",
    name: "China Gold Intl",
    ticker: "2099",
    market: "HK",
    logoLetter: "金",
    logoColor: "#C7A449",
    irUrl: "https://www.chinagoldintl.com/investors/",
    events: [
      {
        id: "cgi-up-1",
        title: "Board meeting / Q1 results window",
        period: "Q1 2026",
        date: "2026-05-14",
        kind: "release",
        upcoming: true,
        hasTranscript: false,
        hasSlides: false,
        hasData: false,
      },
      {
        id: "cgi-1",
        title: "Year-end results",
        period: "FY 2025",
        date: "2026-03-30",
        kind: "release",
        hasTranscript: false,
        hasSlides: true,
        hasData: true,
      },
      {
        id: "cgi-2",
        title: "Quarterly update",
        period: "Q3 2025",
        date: "2025-11-13",
        kind: "release",
        hasTranscript: false,
        hasSlides: false,
        hasData: true,
      },
    ],
    documents: [
      { id: "cgd1", title: "Year-end results", period: "FY 2025", date: "2026-03-30", category: "earnings_release" },
      { id: "cgd2", title: "Presentation", period: "FY 2025", date: "2026-04-23", category: "slides" },
    ],
  },
  {
    id: "kweichow",
    name: "Kweichow Moutai",
    ticker: "600519",
    market: "CN",
    logoLetter: "茅",
    logoColor: "#C41E3A",
    irUrl: "https://www.sse.com.cn/disclosure/listedinfo/announcement/",
    events: [
      {
        id: "m-1",
        title: "业绩说明会",
        period: "2025 三季报",
        date: "2025-10-28",
        kind: "earnings_call",
        hasTranscript: true,
        hasSlides: false,
        hasData: true,
      },
      {
        id: "m-up",
        title: "业绩说明会",
        period: "2025 年报",
        date: "2026-04-10",
        kind: "earnings_call",
        upcoming: true,
        hasTranscript: false,
        hasSlides: false,
        hasData: false,
      },
    ],
    documents: [
      { id: "md1", title: "三季报", period: "Q3 2025", date: "2025-10-29", category: "earnings_release" },
      { id: "md2", title: "半年报", period: "H1 2025", date: "2025-08-13", category: "interim_report" },
    ],
  },
];

export function getCompany(id: string): CompanyProfile | undefined {
  return COMPANY_CATALOG.find((c) => c.id === id);
}

/** Returns nearest upcoming event from static catalog for fallback usage. */
export function getNextCatalogEvent(companyId: string): CompanyEvent | undefined {
  const company = getCompany(companyId);
  if (!company) return undefined;
  const today = new Date().toISOString().slice(0, 10);
  const future = company.events
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  return future[0];
}
