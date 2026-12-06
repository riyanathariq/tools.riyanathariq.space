"use client";

import { ArrowDown, ArrowUp, Loader2, RotateCw, Trash2 } from "lucide-react";
import { useState } from "react";

import { FileDrop } from "@/components/kit";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import {
  downloadPdf,
  loadPdfJsDoc,
  organizePdf,
  readFileBytes,
  renderPageThumbnail,
  type OrganizeOp,
} from "@/lib/pdf";
import { BusyButton, ErrorLine, PDF_ACCEPT } from "@/tools/pdf/_shared";

type OrgPage = OrganizeOp & { thumb?: string };

export default function PdfOrganizeTool() {
  const t = useT("pdf-organize");
  const tc = useT();
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<OrgPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (f: File) => {
    setLoading(true);
    setError(null);
    setFile(f);
    try {
      const bytes = await readFileBytes(f);
      const doc = await loadPdfJsDoc(bytes);
      const next: OrgPage[] = [];
      for (let i = 0; i < doc.numPages; i++) {
        const thumb = await renderPageThumbnail(doc, i + 1, 120);
        next.push({ sourceIndex: i, rotation: 0, thumb });
      }
      setPages(next);
    } catch (e) {
      setFile(null);
      setPages([]);
      setError(e instanceof Error ? e.message : t("errors.load"));
    } finally {
      setLoading(false);
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    setPages((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  };

  const rotate = (index: number) => {
    setPages((prev) =>
      prev.map((p, i) =>
        i === index
          ? { ...p, rotation: ((p.rotation + 90) % 360) as OrgPage["rotation"] }
          : p,
      ),
    );
  };

  const remove = (index: number) => {
    setPages((prev) => prev.filter((_, i) => i !== index));
  };

  const run = async () => {
    if (!file || !pages.length) {
      setError(t("errors.noPages"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await organizePdf(
        file,
        pages.map(({ sourceIndex, rotation }) => ({ sourceIndex, rotation })),
      );
      downloadPdf(`${file.name.replace(/\.pdf$/i, "")}-organized.pdf`, bytes);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel
        title={t("pages")}
        actions={
          <div className="flex gap-2">
            <BusyButton busy={busy || loading} disabled={!pages.length} onClick={() => void run()}>
              {tc("actions.download")}
            </BusyButton>
            <ClearButton
              onClick={() => {
                setFile(null);
                setPages([]);
                setError(null);
              }}
            />
          </div>
        }
      >
        <div className="space-y-3">
          {!file ? (
            <FileDrop
              accept={PDF_ACCEPT}
              kinds={["pdf"]}
              typesLabel="PDF"
              onFiles={(fs) => void load(fs[0]!)}
            />
          ) : null}
          {loading ? (
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <Loader2 className="size-4 animate-spin" /> {t("rendering")}
            </p>
          ) : null}
          {pages.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pages.map((p, i) => (
                <li
                  key={`${p.sourceIndex}-${i}`}
                  className="overflow-hidden rounded-xl border border-line bg-raised"
                >
                  <div className="flex aspect-[3/4] items-center justify-center bg-sunken p-2">
                    {p.thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.thumb}
                        alt={t("pageAlt", { n: p.sourceIndex + 1 })}
                        className="max-h-full max-w-full object-contain"
                        style={{ transform: `rotate(${p.rotation}deg)` }}
                      />
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-1 border-t border-line px-2 py-1.5">
                    <span className="font-mono text-[11px] text-ink-faint">
                      p{p.sourceIndex + 1}
                      {p.rotation ? ` · ${p.rotation}°` : ""}
                    </span>
                    <div className="flex">
                      <button type="button" className="rounded p-1 text-ink-muted hover:bg-sunken" onClick={() => move(i, -1)} aria-label={t("moveEarlier")}>
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button type="button" className="rounded p-1 text-ink-muted hover:bg-sunken" onClick={() => move(i, 1)} aria-label={t("moveLater")}>
                        <ArrowDown className="size-3.5" />
                      </button>
                      <button type="button" className="rounded p-1 text-ink-muted hover:bg-sunken" onClick={() => rotate(i)} aria-label={t("rotate")}>
                        <RotateCw className="size-3.5" />
                      </button>
                      <button type="button" className="rounded p-1 text-ink-muted hover:bg-sunken hover:text-danger-ink" onClick={() => remove(i)} aria-label={t("deletePage")}>
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <ErrorLine message={error} />
        </div>
      </Panel>
    </div>
  );
}
