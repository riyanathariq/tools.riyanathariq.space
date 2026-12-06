"use client";

import { useState } from "react";

import { FileDrop } from "@/components/kit";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { compressPdf, downloadPdf, formatBytes } from "@/lib/pdf";
import { cn } from "@/lib/utils";
import { BusyButton, ErrorLine, PDF_ACCEPT } from "@/tools/pdf/_shared";

const PRESETS = {
  light: { scale: 1.5, quality: 0.85 },
  medium: { scale: 1.25, quality: 0.72 },
  strong: { scale: 1, quality: 0.55 },
} as const;

export default function PdfCompressTool() {
  const t = useT("pdf-compress");
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<"light" | "medium" | "strong">("medium");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ before: number; after: number } | null>(null);

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const { bytes } = await compressPdf(file, PRESETS[preset]);
      setResult({ before: file.size, after: bytes.byteLength });
      downloadPdf(`${file.name.replace(/\.pdf$/i, "")}-compressed.pdf`, bytes);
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
              setResult(null);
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
      <Panel title={t("quality")}>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(["light", "medium", "strong"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs",
                  preset === p
                    ? "border-success/50 bg-success-soft text-success"
                    : "border-line text-ink-muted hover:border-line",
                )}
              >
                {t(`presets.${p}`)}
              </button>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-ink-faint">{t("hint")}</p>
          <div className="flex flex-wrap gap-2">
            <BusyButton busy={busy} disabled={!file} onClick={() => void run()}>
              {t("run")}
            </BusyButton>
            <ClearButton
              onClick={() => {
                setFile(null);
                setResult(null);
                setError(null);
              }}
            />
          </div>
          {result ? (
            <p className="font-mono text-sm text-success">
              {formatBytes(result.before)} → {formatBytes(result.after)} (
              {result.after < result.before
                ? `−${Math.round((1 - result.after / result.before) * 100)}%`
                : `+${Math.round((result.after / result.before - 1) * 100)}%`}
              )
            </p>
          ) : null}
          <ErrorLine message={error} />
        </div>
      </Panel>
    </div>
  );
}
