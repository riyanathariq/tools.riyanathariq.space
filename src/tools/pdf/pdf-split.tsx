"use client";

import { useEffect, useState } from "react";

import { FileDrop } from "@/components/kit";
import { Input } from "@/components/ui/input";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import {
  downloadPdf,
  extractPages,
  formatBytes,
  loadPdfJsDoc,
  parsePageRanges,
  readFileBytes,
  splitEveryPage,
  zipBlobs,
} from "@/lib/pdf";
import { downloadBlob } from "@/lib/utils";
import { BusyButton, ErrorLine, PDF_ACCEPT } from "@/tools/pdf/_shared";

export default function PdfSplitTool() {
  const t = useT("pdf-split");
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [range, setRange] = useState("1");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    void (async () => {
      try {
        const bytes = await readFileBytes(file);
        const doc = await loadPdfJsDoc(bytes);
        if (!cancelled) {
          setPageCount(doc.numPages);
          setRange(doc.numPages > 1 ? `1-${doc.numPages}` : "1");
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : t("errors.read"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file, t]);

  const runRange = async () => {
    if (!file || !pageCount) return;
    const indices = parsePageRanges(range, pageCount);
    if (!indices.length) {
      setError(t("errors.noPages"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await extractPages(file, indices);
      downloadPdf(`${file.name.replace(/\.pdf$/i, "")}-extract.pdf`, bytes);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  const runEvery = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const parts = await splitEveryPage(file);
      const zip = await zipBlobs(parts.map((p) => ({ name: p.name, data: p.bytes })));
      downloadBlob(`${file.name.replace(/\.pdf$/i, "")}-pages.zip`, zip);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t("source")}>
        <div className="space-y-3">
          <FileDrop
            accept={PDF_ACCEPT}
            kinds={["pdf"]}
            typesLabel="PDF"
            compact={!!file}
            onFiles={(fs) => {
              setFile(fs[0] ?? null);
              setPageCount(0);
              setError(null);
            }}
          />
          {file ? (
            <p className="text-sm text-ink-muted">
              {file.name} · {formatBytes(file.size)}
              {pageCount ? ` · ${t("pageCount", { n: pageCount })}` : ""}
            </p>
          ) : null}
          <label className="block space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">
              {t("range")}
            </span>
            <Input
              value={range}
              onChange={(e) => setRange(e.target.value)}
              placeholder="1-3,5,8-10"
              disabled={!file}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <BusyButton busy={busy} disabled={!file} onClick={() => void runRange()}>
              {t("extract")}
            </BusyButton>
            <BusyButton
              busy={busy}
              disabled={!file}
              variant="outline"
              onClick={() => void runEvery()}
            >
              {t("splitEvery")}
            </BusyButton>
            <ClearButton
              onClick={() => {
                setFile(null);
                setPageCount(0);
                setError(null);
              }}
            />
          </div>
          <ErrorLine message={error} />
        </div>
      </Panel>
      <Panel title={t("examplesTitle")}>
        <ul className="space-y-2 font-mono text-sm text-ink-muted">
          {t.list("examples").map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
