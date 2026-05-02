/**
 * Build next-event feed for watchlist companies.
 *
 * Current adapters:
 * - Tencent: parse official IR Investors page "Add to Calendar" JSON block
 * - Others: fallback to local catalog-like seed data (for MVP demo continuity)
 *
 * Output:
 *   public/ingest/next-events.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outPath = path.join(root, "public", "ingest", "next-events.json");

const IR_BASE = {
  tencent: "https://www.tencent.com/en-us/investors.html",
  alibaba: "https://www.alibabagroup.com/en/ir",
  apple: "https://www.apple.com/investor/",
  china_gold_intl: "https://www.chinagoldintl.com/investors/",
  kweichow: "https://www.sse.com.cn/disclosure/listedinfo/announcement/",
};

function withOfficialUrl(row) {
  return {
    ...row,
    officialUrl: row.officialUrl ?? row.sourceUrl ?? IR_BASE[row.companyId] ?? null,
  };
}

const fallback = {
  tencent: {
    companyId: "tencent",
    title: "Results announcement",
    period: "Tencent 2026 First Quarter Results Announcement",
    kind: "earnings_release_or_call",
    date: "2026-05-13",
    time: "20:00",
    timezone: "Asia/Hong_Kong",
    sourceType: "fallback_catalog",
    sourceUrl: IR_BASE.tencent,
    officialUrl: IR_BASE.tencent,
  },
  alibaba: {
    companyId: "alibaba",
    title: "Earnings call",
    period: "Q4 FY2025",
    kind: "earnings_call",
    date: "2026-05-15",
    time: null,
    timezone: null,
    sourceType: "fallback_catalog",
    sourceUrl: IR_BASE.alibaba,
    officialUrl: IR_BASE.alibaba,
  },
  apple: {
    companyId: "apple",
    title: "Earnings call",
    period: "Q3 FY2026",
    kind: "earnings_call",
    date: "2026-07-30",
    time: null,
    timezone: null,
    sourceType: "fallback_catalog",
    sourceUrl: IR_BASE.apple,
    officialUrl: IR_BASE.apple,
  },
  china_gold_intl: {
    companyId: "china_gold_intl",
    title: "Board meeting / Q1 results window",
    period: "Q1 2026",
    kind: "earnings_release_window",
    date: "2026-05-14",
    time: null,
    timezone: "Asia/Hong_Kong",
    sourceType: "public_report_estimate",
    sourceUrl: IR_BASE.china_gold_intl,
    officialUrl: IR_BASE.china_gold_intl,
  },
  kweichow: {
    companyId: "kweichow",
    title: "业绩说明会",
    period: "2025 年报",
    kind: "earnings_call",
    date: "2026-04-10",
    time: null,
    timezone: null,
    sourceType: "fallback_catalog",
    sourceUrl: IR_BASE.kweichow,
    officialUrl: IR_BASE.kweichow,
  },
};

function mmDdYyyyToIso(s) {
  const m = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!m) return null;
  return `${m[3]}-${m[1]}-${m[2]}`;
}

async function fetchTencentNextEvent() {
  const url = "https://www.tencent.com/en-us/investors.html";
  const res = await fetch(url, {
    headers: { "User-Agent": "CopyQuartr/0.1 (next-event sync)" },
  });
  if (!res.ok) throw new Error(`Tencent investors page failed: ${res.status}`);
  const html = await res.text();

  const regex =
    /"title":"([^"]*Results Announcement[^"]*)".*?"dateStart":"(\d{2}-\d{2}-\d{4})".*?"timeStart":"(\d{2}:\d{2})".*?"timeZone":"([^"]+)"/gs;

  const today = new Date().toISOString().slice(0, 10);
  let best = null;
  for (const m of html.matchAll(regex)) {
    const title = m[1];
    const dateIso = mmDdYyyyToIso(m[2]);
    const time = m[3];
    const timezone = m[4];
    if (!dateIso || dateIso < today) continue;
    if (!best || dateIso < best.date) {
      best = { title, date: dateIso, time, timezone };
    }
  }

  if (!best) return null;

  return {
    companyId: "tencent",
    title: "Results announcement",
    period: best.title,
    kind: "earnings_release_or_call",
    date: best.date,
    time: best.time,
    timezone: best.timezone,
    sourceType: "official_ir_page",
    sourceUrl: url,
    officialUrl: url,
  };
}

async function main() {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const items = [];
  try {
    const tencent = await fetchTencentNextEvent();
    if (tencent) items.push(tencent);
  } catch (err) {
    console.warn("Tencent sync failed, fallback will be used:", err?.message || err);
  }

  const existingIds = new Set(items.map((x) => x.companyId));
  for (const row of Object.values(fallback)) {
    if (!existingIds.has(row.companyId)) items.push(row);
  }

  const normalized = items.map((row) => withOfficialUrl(row));
  normalized.sort((a, b) => a.date.localeCompare(b.date));
  const payload = {
    generatedAt: new Date().toISOString(),
    items: normalized,
  };

  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Wrote ${items.length} next-event rows -> public/ingest/next-events.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
