"use client";

import { Download, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  Advanced,
  BatchQueue,
  FileDrop,
  PresetChips,
  ResultBar,
  StatTiles,
  useWorker,
  type BatchItem,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { formatBytes, renameExtension } from "@/lib/files";
import { downloadBlob } from "@/lib/utils";
import { WorkerCancelled } from "@/lib/worker-rpc";
import type { ToolProps } from "@/registry/types";
import {
  convertOnMainThread,
  EXTENSIONS,
  OUTPUT_TYPES,
  sizeChange,
  type ConvertInput,
  type ConvertOutput,
  type OutputType,
} from "@/tools/image/convert";

const FAVICON_SIZES = [16, 32, 48, 180] as const;

/** Error whose message is a dictionary key, so the component can translate it. */
class KeyedError extends Error {
  key: string;
  constructor(key: string) {
    super(key);
    this.key = key;
  }
}

async function imageToPngBlob(src: string, size: number): Promise<Blob> {
  const img = new Image();
  img.src = src;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new KeyedError("errors.load"));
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
}

type ImageTab = "convert" | "favicon";

type Result = { file: File; output: ConvertOutput; url: string } | { file: File; error: string };

const SAMPLES: Record<string, { url: string; name: string }> = {
  jpeg: { url: "/samples/sample.jpg", name: "sample.jpg" },
  png: { url: "/samples/sample.png", name: "sample.png" },
  webp: { url: "/samples/sample.webp", name: "sample.webp" },
};

const isOutputType = (v: unknown): v is OutputType => OUTPUT_TYPES.includes(v as OutputType);

const createWorker = () => new Worker(new URL("./convert.worker.ts", import.meta.url), { type: "module" });

export default function ImageConverterTool({ preset }: ToolProps) {
  const t = useT("image-converter");
  const tc = useT();
  const [tab, setTab] = useState<ImageTab>("convert");
  const [files, setFiles] = useState<File[]>([]);
  const [type, setType] = useState<OutputType>(isOutputType(preset?.to) ? preset.to : "image/png");
  const [quality, setQuality] = useState(0.92);
  const [maxWidth, setMaxWidth] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [batch, setBatch] = useState<BatchItem[]>([]);
  const [batchRunning, setBatchRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<Partial<Record<(typeof FAVICON_SIZES)[number], string>>>({});
  const [loading, setLoading] = useState(false);
  const worker = useWorker<ConvertInput, ConvertOutput>(createWorker);
  const sample = SAMPLES[typeof preset?.from === "string" ? preset.from : "jpeg"] ?? SAMPLES.jpeg;
  const file = files.length === 1 ? files[0] : null;
  const [preview, setPreview] = useState<string | null>(null);
  const formatName = EXTENSIONS[type].toUpperCase();

  // The source preview (favicon tab) is replaced in handlers; this frees the last one on unmount.
  const previewRef = useRef<string | null>(null);
  const showPreview = (next: File | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next ? URL.createObjectURL(next) : null;
    setPreview(previewRef.current);
  };
  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  const errorText = useCallback(
    (e: unknown, fallback: string) =>
      e instanceof KeyedError ? t(e.key) : e instanceof Error ? e.message : t(fallback),
    [t],
  );

  /** Worker first; the main thread covers browsers without OffscreenCanvas and SVG input. */
  const { run } = worker;
  const convert = useCallback(
    async (input: ConvertInput): Promise<ConvertOutput> => {
      let output: ConvertOutput;
      try {
        if (typeof OffscreenCanvas === "undefined" || input.file.type === "image/svg+xml") throw new Error("fallback");
        output = await run(input);
      } catch (e) {
        if (e instanceof WorkerCancelled) throw e;
        output = await convertOnMainThread(input);
      }
      // Some browsers silently fall back to PNG for formats they can't encode.
      if (output.blob.type !== input.type) throw new KeyedError("errors.unsupported");
      return output;
    },
    [run],
  );

  // Live result for a single image: re-encode whenever a setting changes.
  useEffect(() => {
    if (!file || tab !== "convert") return;
    let cancelled = false;
    let url: string | null = null;
    const timer = window.setTimeout(() => {
      convert({ file, type, quality, maxWidth })
        .then((output) => {
          if (cancelled) return;
          url = URL.createObjectURL(output.blob);
          setResult({ file, output, url });
        })
        .catch((e: unknown) => {
          if (!cancelled && !(e instanceof WorkerCancelled)) {
            setResult({ file, error: e instanceof KeyedError ? t(e.key, { format: formatName }) : t("errors.convert", { name: file.name }) });
          }
        });
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, type, quality, maxWidth, tab, convert, t, formatName]);

  const revokeFavicons = () =>
    setGenerated((prev) => {
      for (const url of Object.values(prev)) if (url) URL.revokeObjectURL(url);
      return {};
    });

  const onFiles = (incoming: File[]) => {
    setError(null);
    setResult(null);
    setBatch([]);
    revokeFavicons();
    setFiles(incoming);
    showPreview(incoming[0] ?? null);
  };

  const clear = () => {
    worker.cancel();
    setFiles([]);
    showPreview(null);
    setResult(null);
    setBatch([]);
    setError(null);
    revokeFavicons();
  };

  useEffect(() => {
    return () => {
      for (const url of Object.values(generated)) {
        if (url) URL.revokeObjectURL(url);
      }
    };
  }, [generated]);

  const outName = (name: string) => renameExtension(name, EXTENSIONS[type]);

  const runBatch = async () => {
    const items: BatchItem[] = files.map((f, i) => ({ id: `${i}-${f.name}`, name: f.name, size: f.size, status: "queued" }));
    setBatch(items);
    setBatchRunning(true);
    try {
      for (let i = 0; i < files.length; i++) {
        setBatch((prev) => prev.map((it, j) => (j === i ? { ...it, status: "working" } : it)));
        try {
          const output = await convert({ file: files[i], type, quality, maxWidth });
          setBatch((prev) =>
            prev.map((it, j) => (j === i ? { ...it, status: "done", result: output.blob, resultName: outName(files[i].name) } : it)),
          );
        } catch (e) {
          if (e instanceof WorkerCancelled) return;
          const message = e instanceof KeyedError ? t(e.key, { format: formatName }) : t("errors.convert", { name: files[i].name });
          setBatch((prev) => prev.map((it, j) => (j === i ? { ...it, status: "error", error: message } : it)));
        }
      }
    } finally {
      setBatchRunning(false);
    }
  };

  const generateFavicons = useCallback(async () => {
    if (!preview) return;
    setLoading(true);
    setError(null);
    try {
      const next: Partial<Record<(typeof FAVICON_SIZES)[number], string>> = {};
      for (const size of FAVICON_SIZES) {
        const blob = await imageToPngBlob(preview, size);
        next[size] = URL.createObjectURL(blob);
      }
      setGenerated((prev) => {
        for (const url of Object.values(prev)) {
          if (url) URL.revokeObjectURL(url);
        }
        return next;
      });
    } catch (e) {
      setError(errorText(e, "errors.favicon"));
    } finally {
      setLoading(false);
    }
  }, [preview, errorText]);

  const downloadOne = useCallback(
    async (size: (typeof FAVICON_SIZES)[number]) => {
      if (!preview) return;
      const blob = await imageToPngBlob(preview, size);
      downloadBlob(`favicon-${size}x${size}.png`, blob);
    },
    [preview],
  );

  const downloadAll = useCallback(async () => {
    if (!preview) return;
    setLoading(true);
    try {
      for (const size of FAVICON_SIZES) {
        const blob = await imageToPngBlob(preview, size);
        downloadBlob(`favicon-${size}x${size}.png`, blob);
        await new Promise((r) => setTimeout(r, 150));
      }
    } catch (e) {
      setError(errorText(e, "errors.download"));
    } finally {
      setLoading(false);
    }
  }, [preview, errorText]);

  const done = result && "output" in result && result.file === file ? result : null;
  const failed = result && "error" in result && result.file === file ? result.error : null;
  const change = done ? sizeChange(done.file.size, done.output.blob.size) : 0;
  const fileName = files[0]?.name ?? null;

  return (
    <div className="flex flex-col gap-3">
      <PresetChips
        engine="image-converter"
        carry={() => (files[0] ? { kind: "image", name: files[0].name, from: "image-converter", blob: files[0] } : null)}
      />
      <div className="flex flex-wrap gap-2">
        {(["convert", "favicon"] as const).map((key) => (
          <Button key={key} type="button" variant={tab === key ? "primary" : "outline"} aria-pressed={tab === key} onClick={() => setTab(key)}>
            {t(`tabs.${key}`)}
          </Button>
        ))}
      </div>

      <FileDrop
        accept="image/*"
        kinds={["image"]}
        typesLabel="JPG, PNG, WebP, GIF, SVG"
        onFiles={onFiles}
        multiple={tab === "convert"}
        sample={sample}
        compact={files.length > 0}
      />

      {files.length > 0 && tab === "convert" ? (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-raised p-3">
            <div role="group" aria-label={t("format")} className="flex flex-wrap gap-2">
              {OUTPUT_TYPES.map((f) => (
                <Button key={f} type="button" variant={type === f ? "primary" : "outline"} aria-pressed={type === f} onClick={() => setType(f)}>
                  {EXTENSIONS[f].toUpperCase()}
                </Button>
              ))}
            </div>
            {type !== "image/png" ? (
              <label className="flex min-w-[12rem] flex-1 items-center gap-3 text-sm text-ink-muted">
                {t("quality")}
                <input
                  type="range"
                  min={0.3}
                  max={1}
                  step={0.01}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="min-w-0 flex-1 accent-accent"
                />
                <span className="w-10 font-mono text-ink">{Math.round(quality * 100)}</span>
              </label>
            ) : null}
            <ClearButton onClick={clear} />
          </div>

          <Advanced>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              {t("maxWidth")}
              <Input
                type="number"
                min={0}
                max={10000}
                value={maxWidth}
                onChange={(e) => setMaxWidth(Math.max(0, Number(e.target.value) || 0))}
                className="w-28"
              />
            </label>
            <span className="text-xs text-ink-muted">{t("maxWidthHint")}</span>
          </Advanced>

          {file ? (
            <>
              {failed ? (
                <p role="alert" className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
                  {failed}
                </p>
              ) : null}
              <StatTiles
                items={
                  done
                    ? [
                        { label: tc("kit.stats.original"), value: formatBytes(done.file.size) },
                        { label: tc("kit.stats.result"), value: formatBytes(done.output.blob.size) },
                        {
                          label: tc("kit.stats.change"),
                          value: `${change > 0 ? "+" : ""}${change}%`,
                          tone: change < 0 ? "good" : change > 0 ? "bad" : undefined,
                        },
                        { label: tc("kit.stats.dimensions"), value: `${done.output.width}×${done.output.height}` },
                      ]
                    : []
                }
              />
              <Panel title={t("preview")}>
                {done ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={done.url} alt={t("preview")} className="mx-auto max-h-80 max-w-full rounded-xl border border-line" />
                ) : !failed ? (
                  <p className="flex min-h-24 items-center justify-center gap-2 text-sm text-ink-muted">
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    {t("converting")}
                  </p>
                ) : null}
              </Panel>
              <ResultBar
                engine="image-converter"
                disabled={!done}
                onDownload={() => done && downloadBlob(outName(done.file.name), done.output.blob)}
                downloadLabel={t("downloadAs", { format: formatName })}
                handoff={() =>
                  done
                    ? {
                        kind: "image",
                        name: outName(done.file.name),
                        from: "image-converter",
                        blob: new File([done.output.blob], outName(done.file.name), { type: done.output.blob.type }),
                      }
                    : null
                }
                onReset={clear}
              />
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => void runBatch()} disabled={batchRunning}>
                  {batchRunning ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
                  {t("convertAll", { n: files.length, format: formatName })}
                </Button>
                {batchRunning ? (
                  <Button type="button" variant="ghost" onClick={() => worker.cancel()}>
                    {tc("actions.cancel")}
                  </Button>
                ) : null}
              </div>
              {batch.length ? (
                <BatchQueue items={batch} zipName={`images-${EXTENSIONS[type]}.zip`} />
              ) : (
                <ul className="grid gap-1 text-sm text-ink-muted">
                  {files.map((f, i) => (
                    <li key={`${i}-${f.name}`} className="truncate">
                      {f.name} <span className="text-ink-faint">· {formatBytes(f.size)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      ) : null}

        {preview && tab === "favicon" ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-sunken p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="truncate text-sm text-ink-muted">
                <span className="text-ink-faint">{t("file")} </span>
                {fileName}
              </p>
              <ClearButton onClick={clear} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" onClick={generateFavicons} disabled={loading}>
                {loading ? t("generating") : t("generatePreviews")}
              </Button>
              <Button type="button" variant="outline" onClick={downloadAll} disabled={loading}>
                <Download className="size-4" />
                {t("downloadAll")}
              </Button>
            </div>

            <Panel title={t("sourcePreview")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt={t("sourceAlt")} className="max-h-32 max-w-full rounded-xl border border-line" />
            </Panel>

            <Panel title={t("faviconSizes")}>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {FAVICON_SIZES.map((size) => (
                  <div
                    key={size}
                    className="flex flex-col items-center gap-2 rounded-xl border border-line bg-raised p-3"
                  >
                    <p className="text-xs text-ink-faint">
                      {size}×{size}
                    </p>
                    {generated[size] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={generated[size]}
                        alt={`${size}x${size}`}
                        width={size}
                        height={size}
                        className="rounded bg-white"
                        style={{ width: Math.min(size, 64), height: Math.min(size, 64) }}
                      />
                    ) : (
                      <div className="flex size-12 items-center justify-center text-xs text-ink-faint">—</div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 min-h-9 px-2.5 text-xs"
                      onClick={() => downloadOne(size)}
                      disabled={!preview}
                    >
                      {tc("actions.download")}
                    </Button>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        ) : null}

        {error ? <p className="text-sm text-danger-ink">{error}</p> : null}
    </div>
  );
}
