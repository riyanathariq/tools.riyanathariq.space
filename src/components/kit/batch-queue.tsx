"use client";

import { AlertCircle, CheckCircle2, Download, Loader2, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { formatBytes, zipBlobs } from "@/lib/files";
import { cn, downloadBlob } from "@/lib/utils";

export interface BatchItem {
  id: string;
  name: string;
  size: number;
  status: "queued" | "working" | "done" | "error";
  /** 0–1 while working. */
  progress?: number;
  error?: string;
  result?: Blob;
  resultName?: string;
}

/** Per-file progress for batch mode, with single downloads and "Download all" as a ZIP. */
export function BatchQueue({
  items,
  zipName,
  onRemove,
  className,
}: {
  items: BatchItem[];
  zipName: string;
  onRemove?: (id: string) => void;
  className?: string;
}) {
  const t = useT();
  const [zipping, setZipping] = useState(false);
  const done = items.filter((i) => i.status === "done" && i.result);

  const downloadZip = async () => {
    setZipping(true);
    try {
      const zip = await zipBlobs(done.map((i) => ({ name: i.resultName ?? i.name, data: i.result! })));
      downloadBlob(zipName, zip);
    } finally {
      setZipping(false);
    }
  };

  return (
    <section className={cn("rounded-2xl border border-line bg-raised", className)} aria-label={t("kit.batch.title")}>
      <header className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
          {t("kit.batch.summary", { done: done.length, total: items.length })}
        </h2>
        <Button
          type="button"
          variant="outline"
          className="h-9 min-h-9 px-3"
          disabled={done.length === 0 || zipping}
          onClick={() => void downloadZip()}
        >
          {zipping ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
          {zipping ? t("kit.batch.zipping") : t("kit.batch.downloadZip")}
        </Button>
      </header>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-3 py-2">
            <StatusIcon status={item.status} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{item.resultName ?? item.name}</p>
              <p className={cn("text-xs", item.status === "error" ? "text-danger-ink" : "text-ink-muted")}>
                {item.status === "error"
                  ? (item.error ?? t("kit.batch.failed"))
                  : item.status === "done" && item.result
                    ? `${formatBytes(item.size)} → ${formatBytes(item.result.size)}`
                    : t(`kit.batch.${item.status}`)}
              </p>
              {item.status === "working" && item.progress !== undefined ? (
                <progress className="mt-1 h-1 w-full accent-accent" value={item.progress} max={1} />
              ) : null}
            </div>
            {item.status === "done" && item.result ? (
              <Button
                type="button"
                variant="ghost"
                className="h-9 min-h-9 px-2.5"
                aria-label={`${t("kit.result.download")} ${item.resultName ?? item.name}`}
                onClick={() => downloadBlob(item.resultName ?? item.name, item.result!)}
              >
                <Download className="size-4" aria-hidden="true" />
              </Button>
            ) : null}
            {onRemove ? (
              <Button
                type="button"
                variant="ghost"
                className="h-9 min-h-9 px-2.5"
                aria-label={`${t("actions.remove")} ${item.name}`}
                onClick={() => onRemove(item.id)}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function StatusIcon({ status }: { status: BatchItem["status"] }) {
  if (status === "done") return <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />;
  if (status === "error") return <AlertCircle className="size-4 shrink-0 text-danger-ink" aria-hidden="true" />;
  if (status === "working") return <Loader2 className="size-4 shrink-0 animate-spin text-accent" aria-hidden="true" />;
  return <span className="size-4 shrink-0 rounded-full border border-line-strong" aria-hidden="true" />;
}
