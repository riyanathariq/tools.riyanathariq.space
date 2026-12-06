"use client";

import { Download } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { FileDrop } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ClearButton, DownloadButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { downloadBlob, downloadText } from "@/lib/utils";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <rect width="120" height="120" rx="16" fill="#10b981"/>
  <circle cx="60" cy="60" r="28" fill="#064e3b"/>
  <text x="60" y="66" text-anchor="middle" fill="white" font-size="18" font-family="sans-serif">SVG</text>
</svg>`;

/** Error whose message is a dictionary key, so the component can translate it. */
class KeyedError extends Error {
  key: string;
  constructor(key: string) {
    super(key);
    this.key = key;
  }
}

async function svgToPngBlob(svgText: string, size: number): Promise<Blob> {
  const blob = new Blob([svgText], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new KeyedError("errors.render"));
    });
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new KeyedError("errors.canvas");
    ctx.drawImage(img, 0, 0, size, size);
    const png = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png"),
    );
    if (!png) throw new KeyedError("errors.png");
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function SvgConverterTool() {
  const t = useT("svg-converter");
  const [svg, setSvgState] = useState("");
  const [pngSize, setPngSize] = useState(512);
  const [convertError, setConvertError] = useState<string | null>(null);
  const [converting, setConverting] = useState(false);

  const setSvg = useCallback((value: string) => {
    setSvgState(value);
    setConvertError(null);
  }, []);

  const looksLikeSvg = svg.includes("<svg");
  const previewUrl = useMemo(
    () =>
      svg.trim() && looksLikeSvg
        ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
        : null,
    [svg, looksLikeSvg],
  );
  const error = svg.trim() && !looksLikeSvg ? t("errors.notSvg") : convertError;

  const onFiles = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSvg(String(reader.result ?? ""));
    reader.readAsText(file);
  }, [setSvg]);

  const downloadSvg = useCallback(() => {
    if (!svg.trim()) return;
    downloadText("image.svg", svg, "image/svg+xml");
  }, [svg]);

  const downloadPng = useCallback(async () => {
    if (!svg.trim()) return;
    setConverting(true);
    setConvertError(null);
    try {
      const png = await svgToPngBlob(svg, Math.min(4096, Math.max(16, pngSize)));
      downloadBlob(`image-${pngSize}.png`, png);
    } catch (e) {
      setConvertError(e instanceof KeyedError ? t(e.key) : e instanceof Error ? e.message : t("errors.png"));
    } finally {
      setConverting(false);
    }
  }, [svg, pngSize, t]);

  return (
    <div className="flex flex-col gap-3">
      <FileDrop
        accept=".svg,image/svg+xml,text/plain"
        kinds={[]}
        typesLabel="SVG, TXT"
        onFiles={onFiles}
      />

      <Panel
        title={t("source")}
        actions={
          svg ? (
            <>
              <ClearButton onClick={() => setSvg("")} />
              <DownloadButton value={svg} filename="image.svg" />
            </>
          ) : undefined
        }
      >
        <Textarea
          value={svg}
          onChange={(e) => setSvg(e.target.value)}
          placeholder={t("placeholder")}
          aria-label={t("source")}
          className="min-h-[8rem] font-mono text-xs"
        />
        {!svg ? (
          <Button type="button" variant="outline" className="mt-2" onClick={() => setSvg(SAMPLE_SVG)}>
            {t("loadSample")}
          </Button>
        ) : null}
      </Panel>

      {error ? <p className="text-sm text-danger-ink">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <label className="text-sm text-ink-muted">
          {t("pngSize")}
          <Input
            type="number"
            min={16}
            max={4096}
            value={pngSize}
            onChange={(e) => setPngSize(Number(e.target.value) || 512)}
            className="ml-2 inline-block w-24"
          />
        </label>
        <Button type="button" onClick={downloadSvg} disabled={!svg.trim()}>
          <Download className="size-4" />
          {t("downloadSvg")}
        </Button>
        <Button type="button" onClick={downloadPng} disabled={!svg.trim() || converting}>
          <Download className="size-4" />
          {converting ? t("converting") : t("downloadPng")}
        </Button>
      </div>

      <Panel title={t("preview")}>
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={t("previewAlt")}
            className="max-h-64 max-w-full rounded-xl border border-line bg-sunken p-4"
          />
        ) : (
          <p className="text-sm text-ink-faint">{t("previewEmpty")}</p>
        )}
      </Panel>
    </div>
  );
}
