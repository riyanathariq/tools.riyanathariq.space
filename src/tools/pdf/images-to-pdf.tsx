"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { FileDrop, ResultBar } from "@/components/kit";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { downloadPdf, imagesToPdf as buildImagesPdf } from "@/lib/pdf";
import { downloadBlob } from "@/lib/utils";
import { BusyButton, ErrorLine } from "@/tools/pdf/_shared";

export default function ImagesToPdfTool() {
  const t = useT("images-to-pdf");
  const tc = useT();
  const [files, setFiles] = useState<File[]>([]);
  const [page, setPage] = useState<"fit" | "a4" | "letter">("fit");
  const [landscape, setLandscape] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [built, setBuilt] = useState<File | null>(null);

  const clear = () => {
    setFiles([]);
    setBuilt(null);
    setError(null);
  };

  const previews = useMemo(
    () => files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const move = (index: number, dir: -1 | 1) => {
    setBuilt(null);
    setFiles((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  };

  const run = async () => {
    if (!files.length) {
      setError(t("errors.needOne"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await buildImagesPdf(files, { page, landscape });
      downloadPdf("images.pdf", bytes);
      setBuilt(new File([bytes.slice()], "images.pdf", { type: "application/pdf" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t("images")}>
        <div className="space-y-3">
          <FileDrop
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            kinds={["image"]}
            typesLabel="JPG, PNG, WebP"
            multiple
            onFiles={(incoming) => {
              setBuilt(null);
              setFiles((prev) => [...prev, ...incoming]);
            }}
            sample={{ url: "/samples/sample.jpg", name: "sample.jpg" }}
            compact={files.length > 0}
          />
          {files.length ? (
            <ul className="space-y-2">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-line bg-raised p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previews[i]?.url} alt="" className="size-12 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">{f.name}</span>
                  <button type="button" className="rounded p-1.5 text-ink-muted hover:bg-sunken" onClick={() => move(i, -1)} aria-label={tc("actions.moveUp")}>
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" className="rounded p-1.5 text-ink-muted hover:bg-sunken" onClick={() => move(i, 1)} aria-label={tc("actions.moveDown")}>
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded p-1.5 text-ink-muted hover:bg-sunken hover:text-danger-ink"
                    onClick={() => {
                        setBuilt(null);
                        setFiles((prev) => prev.filter((_, j) => j !== i));
                      }}
                    aria-label={tc("actions.remove")}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Panel>
      <Panel title={t("options")}>
        <div className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">{t("pageSize")}</span>
            <select
              className="h-10 w-full rounded-xl border border-line bg-sunken px-3 text-sm text-ink"
              value={page}
              onChange={(e) => setPage(e.target.value as typeof page)}
            >
              <option value="fit">{t("fit")}</option>
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={landscape}
              onChange={(e) => setLandscape(e.target.checked)}
              disabled={page === "fit"}
            />
            {t("landscape")}
          </label>
          <div className="flex flex-wrap gap-2">
            <BusyButton busy={busy} onClick={() => void run()}>
              {t("run")}
            </BusyButton>
            <ClearButton onClick={clear} />
          </div>
          <ErrorLine message={error} />
          {built ? (
            <ResultBar
              engine="images-to-pdf"
              onDownload={() => downloadBlob(built.name, built)}
              handoff={() => ({ kind: "pdf", name: built.name, from: "images-to-pdf", blob: built })}
              onReset={clear}
            />
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
