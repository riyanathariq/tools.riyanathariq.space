"use client";

import { useState } from "react";

import { FileDrop } from "@/components/kit";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { formatBytes, pdfPagesToImages, zipBlobs } from "@/lib/pdf";
import { downloadBlob } from "@/lib/utils";
import { BusyButton, ErrorLine, PDF_ACCEPT } from "@/tools/pdf/_shared";

export default function PdfToImagesTool() {
  const t = useT("pdf-to-images");
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const images = await pdfPagesToImages(file, {
        format,
        scale,
        quality: 0.92,
      });
      if (images.length === 1) {
        downloadBlob(images[0].name, images[0].blob);
      } else {
        const zip = await zipBlobs(images.map((img) => ({ name: img.name, data: img.blob })));
        downloadBlob(`${file.name.replace(/\.pdf$/i, "")}-images.zip`, zip);
      }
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
              setError(null);
            }}
          />
          {file ? (
            <p className="text-sm text-ink-muted">
              {file.name} · {formatBytes(file.size)}
            </p>
          ) : null}
        </div>
      </Panel>
      <Panel title={t("export")}>
        <div className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">{t("format")}</span>
            <select
              className="h-10 w-full rounded-xl border border-line bg-sunken px-3 text-sm"
              value={format}
              onChange={(e) => setFormat(e.target.value as "png" | "jpeg")}
            >
              <option value="png">PNG</option>
              <option value="jpeg">JPEG</option>
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">
              {t("scale", { n: scale })}
            </span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.5}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <BusyButton busy={busy} disabled={!file} onClick={() => void run()}>
              {t("run")}
            </BusyButton>
            <ClearButton onClick={() => { setFile(null); setError(null); }} />
          </div>
          <ErrorLine message={error} />
        </div>
      </Panel>
    </div>
  );
}
