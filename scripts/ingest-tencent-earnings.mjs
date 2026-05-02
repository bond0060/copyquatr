/**
 * Minimal ingest: download Tencent's official earnings press release PDF from IR,
 * extract plain text with pdf-parse, write to public/ingest/ for the web app.
 *
 * Usage:
 *   npm run ingest:tencent
 *   TENCENT_EARNINGS_PDF_URL=<pdf url> npm run ingest:tencent
 *
 * Note: This PDF is the regulatory/PR "results announcement", not a verbatim
 * conference-call transcript (Q&A dialogue is generally not in this document).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFParse } from "pdf-parse";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "public", "ingest");

const DEFAULT_PDF =
  "https://static.www.tencent.com/uploads/2026/03/18/e6a646796d0d869acc76271c9ee1a6a5.pdf";

async function main() {
  const pdfUrl = process.env.TENCENT_EARNINGS_PDF_URL || DEFAULT_PDF;
  fs.mkdirSync(outDir, { recursive: true });

  const res = await fetch(pdfUrl, {
    headers: {
      "User-Agent": "CopyQuartr/0.1 (earnings PDF ingest)",
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch PDF: HTTP ${res.status}`);

  const buf = Buffer.from(await res.arrayBuffer());
  const parser = new PDFParse({ data: buf });
  const textResult = await parser.getText();
  await parser.destroy();

  const text = textResult.text.replace(/\r\n/g, "\n").trim();
  const meta = {
    kind: "tencent_official_press_release_pdf",
    titleZh: "腾讯控股：2025 全年及第四季度业绩（官方新闻稿）",
    titleEn: "Tencent 2025 Annual and Fourth Quarter Results (press release)",
    sourcePdfUrl: pdfUrl,
    sourcePageZh: "https://www.tencent.com/zh-cn/investors/financial-news.html",
    sourcePageEn: "https://www.tencent.com/en-us/investors/financial-news.html",
    extractedAt: new Date().toISOString(),
    textLength: text.length,
    pdfPages: textResult.pages?.length ?? null,
    disclaimerZh:
      "本内容从腾讯官网发布的业绩公告 PDF 自动抽取为纯文本，用于产品 MVP：含新闻稿正文与管理层引言等，不是电话会议现场的逐字对话记录；分析师问答全文通常不在该 PDF 中。",
  };

  fs.writeFileSync(path.join(outDir, "tencent-official-latest.txt"), text, "utf8");
  fs.writeFileSync(
    path.join(outDir, "tencent-official-latest.meta.json"),
    `${JSON.stringify(meta, null, 2)}\n`,
    "utf8",
  );

  console.log(`Wrote ${meta.textLength} characters → public/ingest/tencent-official-latest.txt`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
