"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { FileDrop } from "@/components/kit";
import { ClearButton, CopyButton, DownloadButton, Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { formatBytes } from "@/lib/files";
import { cn, downloadBlob } from "@/lib/utils";
import type { InputKind } from "@/registry/types";
import { CodecTool, TabButtons } from "@/tools/dev/_shared";

type Mode = "encode" | "decode";

const FILE_SIZE_LIMIT = 8 * 1024 * 1024;
const TEXT_PREVIEW_LIMIT = 4000;
const BASE64_KINDS: InputKind[] = ["base64"];
// The registry's only kind for this tool is the text kind "base64"; useHandoffText takes it.
const FILE_KINDS: InputKind[] = [];

function utf8ToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function bytesToUtf8(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

function base64Encode(text: string): string {
  return bytesToBase64(utf8ToBytes(text));
}

function base64Decode(text: string): string {
  return bytesToUtf8(base64ToBytes(text.replace(/\s/g, "")));
}

function stripBase64Input(raw: string): { b64: string; mime?: string } {
  const trimmed = raw.trim();
  const dataUrlMatch = trimmed.match(/^data:([^;,]+)?(?:;[^,]*)?;base64,([\s\S]+)$/i);
  if (dataUrlMatch) {
    return {
      b64: dataUrlMatch[2].replace(/\s/g, ""),
      mime: dataUrlMatch[1] || undefined,
    };
  }
  return { b64: trimmed.replace(/\s/g, "") };
}

function sniffMime(bytes: Uint8Array): string {
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return "image/gif";
  }
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return "application/pdf";
  }
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return "image/webp";
  }
  try {
    const text = bytesToUtf8(bytes.slice(0, Math.min(bytes.length, 512))).trim();
    if (text.startsWith("{") || text.startsWith("[")) return "application/json";
    if (/^[\x09\x0a\x0d\x20-\x7e]*$/.test(text)) return "text/plain";
  } catch {
    /* binary */
  }
  return "application/octet-stream";
}

type PreviewKind = "image" | "text" | "pdf" | "none";

function previewKindFor(mime: string, bytes: Uint8Array): PreviewKind {
  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("text/") || mime === "application/json" || mime.endsWith("+json")) {
    return "text";
  }
  const sniffed = sniffMime(bytes);
  if (sniffed.startsWith("image/")) return "image";
  if (sniffed === "application/pdf") return "pdf";
  if (sniffed === "text/plain" || sniffed === "application/json") return "text";
  return "none";
}

function guessFilename(rawName: string | null, mime: string): string {
  if (rawName) {
    const base = rawName.replace(/\.(b64|txt)$/i, "");
    if (base && base !== rawName) return base;
    if (base) return base;
  }
  const ext =
    mime === "image/png"
      ? "png"
      : mime === "image/jpeg"
        ? "jpg"
        : mime === "image/gif"
          ? "gif"
          : mime === "image/webp"
            ? "webp"
            : mime === "application/pdf"
              ? "pdf"
              : mime === "application/json"
                ? "json"
                : mime.startsWith("text/")
                  ? "txt"
                  : "bin";
  return `decoded.${ext}`;
}

function Base64FileTool() {
  const t = useT("base64");
  const [mode, setMode] = useState<Mode>("encode");
  const [encodeFile, setEncodeFile] = useState<File | null>(null);
  const [encodeB64, setEncodeB64] = useState("");
  const [encodeError, setEncodeError] = useState<string | null>(null);
  const [encodeBlocked, setEncodeBlocked] = useState(false);
  const [dataUrlMode, setDataUrlMode] = useState(false);

  const [decodeInput, setDecodeInput] = useState("");
  const [decodeFileName, setDecodeFileName] = useState<string | null>(null);
  // Problems with a loaded .b64 file (too large, unreadable); decode errors are derived below.
  const [decodeFileError, setDecodeFileError] = useState<string | null>(null);

  const processEncodeFile = useCallback(
    async (file: File) => {
      setEncodeError(null);
      setEncodeBlocked(false);
      if (file.size > FILE_SIZE_LIMIT) {
        setEncodeError(t("file.encodeTooLarge", { size: formatBytes(file.size) }));
        setEncodeBlocked(true);
        setEncodeFile(file);
        setEncodeB64("");
        return;
      }
      if (file.size > FILE_SIZE_LIMIT * 0.75) {
        setEncodeError(t("file.largeWarning", { size: formatBytes(file.size) }));
      }
      setEncodeFile(file);
      try {
        const buf = await file.arrayBuffer();
        setEncodeB64(bytesToBase64(new Uint8Array(buf)));
      } catch {
        setEncodeError(t("file.readFailed"));
        setEncodeB64("");
      }
    },
    [t],
  );

  const encodeOutput = useMemo(() => {
    if (!encodeB64) return "";
    if (dataUrlMode && encodeFile) {
      const mime = encodeFile.type || "application/octet-stream";
      return `data:${mime};base64,${encodeB64}`;
    }
    return encodeB64;
  }, [encodeB64, dataUrlMode, encodeFile]);

  const decoded = useMemo(() => {
    if (mode !== "decode" || !decodeInput.trim()) return null;
    try {
      const { b64, mime: dataMime } = stripBase64Input(decodeInput);
      if (!b64) throw new Error(t("file.emptyInput"));
      const bytes = base64ToBytes(b64);
      if (bytes.length > FILE_SIZE_LIMIT) {
        throw new Error(t("file.decodedTooLarge", { size: formatBytes(bytes.length) }));
      }
      const mime = dataMime ?? sniffMime(bytes);
      const blob = new Blob([Uint8Array.from(bytes)], { type: mime });
      const kind = previewKindFor(mime, bytes);
      let textPreview: string | null = null;
      if (kind === "text") {
        const full = bytesToUtf8(bytes);
        textPreview =
          full.length > TEXT_PREVIEW_LIMIT
            ? `${full.slice(0, TEXT_PREVIEW_LIMIT)}\n\n${t("file.truncated", { n: full.length.toLocaleString() })}`
            : full;
      }
      return { ok: true as const, blob, mime, kind, textPreview };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : t("file.decodeFailed") };
    }
  }, [decodeInput, mode, t]);

  const decodedBlob = decoded?.ok ? decoded.blob : null;
  const decodedMime = decoded?.ok ? decoded.mime : "application/octet-stream";
  const previewKind: PreviewKind = decoded?.ok ? decoded.kind : "none";
  const textPreview = decoded?.ok ? decoded.textPreview : null;
  const decodeError = decodeFileError ?? (decoded && !decoded.ok ? decoded.error : null);

  // Object URL for image/PDF previews, revoked when the blob changes or the tool unmounts.
  const objectUrl = useMemo(
    () => (decodedBlob && (previewKind === "image" || previewKind === "pdf") ? URL.createObjectURL(decodedBlob) : null),
    [decodedBlob, previewKind],
  );
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const loadDecodeFile = useCallback(
    async (file: File) => {
      if (file.size > FILE_SIZE_LIMIT) {
        setDecodeFileError(t("file.decodeFileTooLarge", { size: formatBytes(file.size) }));
        setDecodeInput("");
        setDecodeFileName(file.name);
        return;
      }
      setDecodeFileName(file.name);
      try {
        const text = await file.text();
        setDecodeInput(text);
        setDecodeFileError(null);
      } catch {
        setDecodeFileError(t("file.readFailed"));
      }
    },
    [t],
  );

  const downloadDecoded = useCallback(() => {
    if (!decodedBlob) return;
    downloadBlob(guessFilename(decodeFileName, decodedMime), decodedBlob);
  }, [decodedBlob, decodeFileName, decodedMime]);

  return (
    <div className="flex min-h-[28rem] flex-col gap-3">
      <TabButtons
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3"
        tabs={[
          ["encode", t("codec.encode")],
          ["decode", t("codec.decode")],
        ]}
        value={mode}
        onChange={setMode}
      />

      {mode === "encode" ? (
        <>
          <FileDrop
            accept=""
            kinds={FILE_KINDS}
            typesLabel={t("file.anyType")}
            compact={encodeFile !== null}
            onFiles={(files) => void processEncodeFile(files[0])}
          />
          {encodeFile ? (
            <div className="rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink-muted">
              <span className="text-ink-faint">{t("file.name")}</span> {encodeFile.name}{" "}
              <span className="text-ink-faint">· MIME:</span>{" "}
              {encodeFile.type || "application/octet-stream"}{" "}
              <span className="text-ink-faint">· {t("file.size")}</span> {formatBytes(encodeFile.size)}
            </div>
          ) : null}
          {encodeError ? (
            <p
              className={cn(
                "rounded-xl border px-3 py-2 text-sm",
                encodeBlocked
                  ? "border-danger bg-danger-soft text-danger-ink"
                  : "border-premium/40 bg-premium-soft text-premium-ink",
              )}
            >
              {encodeError}
            </p>
          ) : null}
          {!encodeBlocked && encodeFile ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant={dataUrlMode ? "primary" : "outline"}
                  onClick={() => setDataUrlMode((v) => !v)}
                >
                  {t("file.dataUrl")}
                </Button>
                <ClearButton
                  onClick={() => {
                    setEncodeFile(null);
                    setEncodeB64("");
                    setEncodeError(null);
                    setEncodeBlocked(false);
                  }}
                />
              </div>
              <Panel
                title={t("file.base64Output")}
                actions={
                  <>
                    <CopyButton value={encodeOutput} />
                    <DownloadButton
                      value={encodeB64}
                      filename={`${encodeFile.name.replace(/\.[^.]+$/, "") || "file"}.b64`}
                    />
                  </>
                }
              >
                <Textarea
                  value={encodeOutput}
                  readOnly
                  aria-label={t("file.base64Output")}
                  className="min-h-[16rem] lg:min-h-[20rem]"
                />
              </Panel>
            </>
          ) : null}
        </>
      ) : (
        <>
          <FileDrop
            accept=".b64,.txt,text/plain"
            kinds={FILE_KINDS}
            typesLabel=".b64, .txt"
            compact={decodeFileName !== null}
            onFiles={(files) => void loadDecodeFile(files[0])}
          />
          <Panel
            title={t("file.base64Input")}
            actions={
              <ClearButton
                onClick={() => {
                  setDecodeInput("");
                  setDecodeFileName(null);
                  setDecodeFileError(null);
                }}
              />
            }
          >
            <Textarea
              value={decodeInput}
              onChange={(e) => {
                setDecodeInput(e.target.value);
                setDecodeFileError(null);
              }}
              placeholder={t("file.decodePlaceholder")}
              aria-label={t("file.base64Input")}
              className="min-h-[12rem]"
            />
          </Panel>
          {decodeError ? (
            <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
              {decodeError}
            </p>
          ) : null}
          {decodedBlob ? (
            <>
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink-muted">
                <span>
                  <span className="text-ink-faint">MIME:</span> {decodedMime}
                </span>
                <span>
                  <span className="text-ink-faint">{t("file.size")}</span> {formatBytes(decodedBlob.size)}
                </span>
                {decodeFileName ? (
                  <span>
                    <span className="text-ink-faint">{t("file.source")}</span> {decodeFileName}
                  </span>
                ) : null}
                <Button type="button" onClick={downloadDecoded}>
                  {t("file.downloadFile")}
                </Button>
              </div>
              {previewKind === "image" && objectUrl ? (
                <Panel title={t("file.preview")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={objectUrl} alt={t("file.previewAlt")} className="max-h-96 max-w-full rounded-xl" />
                </Panel>
              ) : null}
              {previewKind === "pdf" && objectUrl ? (
                <Panel title={t("file.preview")}>
                  <iframe
                    src={objectUrl}
                    title={t("file.pdfPreview")}
                    className="h-[28rem] w-full rounded-xl border border-line bg-sunken"
                  />
                </Panel>
              ) : null}
              {previewKind === "text" && textPreview != null ? (
                <Panel title={t("file.preview")}>
                  <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words font-mono text-sm text-ink">
                    {textPreview}
                  </pre>
                </Panel>
              ) : null}
              {previewKind === "none" ? <p className="text-sm text-ink-faint">{t("file.noPreview")}</p> : null}
            </>
          ) : null}
        </>
      )}
    </div>
  );
}

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(text: string): string {
  const bytes = utf8ToBytes(text);
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32Decode(text: string, invalidChar: (char: string) => string): string {
  const cleaned = text.replace(/=+$/, "").replace(/\s/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) throw new Error(invalidChar(char));
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return bytesToUtf8(new Uint8Array(bytes));
}

type Base64Tab = "text" | "file" | "base32";

export default function Base64Tool() {
  const t = useT("base64");
  const [tab, setTab] = useState<Base64Tab>("text");

  const decodeBase32 = useCallback(
    (text: string) => base32Decode(text, (char) => t("base32.invalidChar", { char })),
    [t],
  );

  return (
    <>
      <TabButtons
        tabs={[
          ["text", t("tabs.text")],
          ["file", t("tabs.file")],
          ["base32", "Base32"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "text" ? (
        <CodecTool
          ns="base64"
          sample="Hello, 世界!"
          encode={base64Encode}
          decode={base64Decode}
          outputFilename="base64.txt"
          handoffKinds={BASE64_KINDS}
        />
      ) : tab === "file" ? (
        <Base64FileTool />
      ) : (
        <CodecTool
          ns="base64"
          sample="Hello, Base32!"
          encode={base32Encode}
          decode={decodeBase32}
          outputFilename="base32.txt"
        />
      )}
    </>
  );
}
