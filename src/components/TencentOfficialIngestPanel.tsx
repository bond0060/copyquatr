import { useEffect, useState } from "react";

type Meta = {
  kind: string;
  titleZh: string;
  titleEn: string;
  sourcePdfUrl: string;
  sourcePageZh: string;
  sourcePageEn: string;
  extractedAt: string;
  textLength: number;
  pdfPages: number | null;
  disclaimerZh: string;
};

/**
 * Loads `public/ingest/*` produced by `npm run ingest:tencent`.
 * Shows official press-release text, not a live-call verbatim transcript.
 */
export function TencentOfficialIngestPanel() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [mRes, tRes] = await Promise.all([
          fetch("/ingest/tencent-official-latest.meta.json"),
          fetch("/ingest/tencent-official-latest.txt"),
        ]);
        if (!mRes.ok || !tRes.ok) {
          throw new Error("找不到 ingested 文件（需先运行 npm run ingest:tencent）");
        }
        const m = (await mRes.json()) as Meta;
        const t = await tRes.text();
        if (!cancelled) {
          setMeta(m);
          setText(t);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "加载失败");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (err) {
    return (
      <div className="mb-6 rounded-2xl bg-surface-card p-4 text-sm leading-relaxed text-muted ring-1 ring-white/[0.06]">
        <p className="font-medium text-white">官方业绩文本（未就绪）</p>
        <p className="mt-2">
          在仓库根目录执行{" "}
          <code className="rounded bg-black/40 px-1.5 py-0.5 text-xs text-white">npm run ingest:tencent</code>{" "}
          生成 <span className="text-white/80">public/ingest/</span> 后刷新页面。
        </p>
        <p className="mt-2 text-xs opacity-80">{err}</p>
      </div>
    );
  }

  if (!meta || !text) {
    return (
      <div className="mb-6 rounded-2xl bg-surface-card p-4 text-sm text-muted ring-1 ring-white/[0.06]">
        正在加载已从官网 PDF 抽取的正文…
      </div>
    );
  }

  const preview = text.slice(0, 1800);
  const shown = expanded ? text : preview + (text.length > preview.length ? "\n\n…" : "");

  return (
    <section className="mb-6 overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/[0.06]">
      <div className="border-b border-white/[0.06] px-4 py-3">
        <h3 className="text-sm font-semibold text-white">业绩会配套 · 官方新闻稿（全文文本）</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">{meta.titleZh}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted/90">{meta.disclaimerZh}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <a className="text-white underline decoration-white/30 hover:decoration-white" href={meta.sourcePdfUrl}>
            打开官方 PDF
          </a>
          <a
            className="text-white underline decoration-white/30 hover:decoration-white"
            href={meta.sourcePageZh}
          >
            中文财务发布页
          </a>
          <a
            className="text-muted underline decoration-white/20 hover:text-white"
            href={meta.sourcePageEn}
          >
            EN financial releases
          </a>
        </div>
        <p className="mt-2 text-[11px] text-muted/80">
          抽取时间 {new Date(meta.extractedAt).toLocaleString("zh-CN")} · 约 {meta.textLength} 字 · PDF{" "}
          {meta.pdfPages ?? "?"} 页
        </p>
      </div>
      <div
        className={`px-4 py-3 font-mono text-[11px] leading-relaxed text-white/85 ${
          expanded ? "max-h-[min(70vh,520px)] overflow-y-auto" : "max-h-64 overflow-hidden"
        }`}
        style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
      >
        {shown}
      </div>
      {text.length > preview.length ? (
        <div className="border-t border-white/[0.06] px-4 py-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-semibold text-white underline decoration-white/30"
          >
            {expanded ? "收起" : "展开全文"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
