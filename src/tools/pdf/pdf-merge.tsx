"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useState } from "react";

import { FileDrop, ResultBar } from "@/components/kit";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { downloadPdf, formatBytes, mergePdfs } from "@/lib/pdf";
import { downloadBlob } from "@/lib/utils";
import { BusyButton, ErrorLine, PDF_ACCEPT } from "@/tools/pdf/_shared";

export default function PdfMergeTool() {
  const t = useT("pdf-merge");
  const tc = useT();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [merged, setMerged] = useState<File | null>(null);

  const add = (incoming: File[]) => {
    setError(null);
    setMerged(null);
    setFiles((prev) => [...prev, ...incoming]);
  };

  const move = (index: number, dir: -1 | 1) => {
    setMerged(null);
    setFiles((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  };

  const clear = () => {
    setFiles([]);
    setMerged(null);
    setError(null);
  };

  const run = async () => {
    if (files.length < 2) {
      setError(t("errors.needTwo"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await mergePdfs(files);
      downloadPdf("merged.pdf", bytes);
      setMerged(new File([bytes.slice()], "merged.pdf", { type: "application/pdf" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t("files")}>
        <div className="space-y-3">
          <FileDrop
            accept={PDF_ACCEPT}
            kinds={["pdf"]}
            typesLabel="PDF"
            multiple
            onFiles={add}
            sample={{ url: "/samples/sample.pdf", name: "sample.pdf" }}
            compact={files.length > 0}
          />
          {files.length ? (
            <ul className="space-y-2">
              {files.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="flex items-center gap-2 rounded-xl border border-line bg-raised px-3 py-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">
                    {f.name}
                    <span className="ml-2 text-xs text-ink-faint">{formatBytes(f.size)}</span>
                  </span>
                  <button type="button" className="rounded-lg p-1.5 text-ink-muted hover:bg-sunken" onClick={() => move(i, -1)} aria-label={tc("actions.moveUp")}>
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" className="rounded-lg p-1.5 text-ink-muted hover:bg-sunken" onClick={() => move(i, 1)} aria-label={tc("actions.moveDown")}>
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-sunken hover:text-danger-ink"
                    onClick={() => {
                      setMerged(null);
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
          <div className="flex flex-wrap gap-2">
            <BusyButton busy={busy} onClick={() => void run()}>
              {t("run")}
            </BusyButton>
            <ClearButton onClick={clear} />
          </div>
          <ErrorLine message={error} />
          {merged ? (
            <ResultBar
              engine="pdf-merge"
              onDownload={() => downloadBlob(merged.name, merged)}
              handoff={() => ({ kind: "pdf", name: merged.name, from: "pdf-merge", blob: merged })}
              onReset={clear}
            />
          ) : null}
        </div>
      </Panel>
      <Panel title={t("notesTitle")}>
        <ul className="space-y-2 text-sm leading-relaxed text-ink-muted">
          {t.list("notes").map((note) => (
            <li key={note}>· {note}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
