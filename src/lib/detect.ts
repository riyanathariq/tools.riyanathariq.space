import type { InputKind } from "@/registry/types";

/** What a dropped file or pasted text looks like. `kinds` is ordered most specific first. */
export interface Detection {
  kinds: InputKind[];
  /** Concrete format for display, e.g. "PNG", "PDF". */
  format?: string;
}

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

const startsWith = (bytes: Uint8Array, sig: number[], offset = 0) =>
  sig.every((b, i) => bytes[offset + i] === b);

/** Identifies binary formats from their leading bytes. Returns null for anything else (text included). */
export function sniffBytes(bytes: Uint8Array): Detection | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { kinds: ["image"], format: "PNG" };
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return { kinds: ["image"], format: "JPEG" };
  if (ascii(bytes, 0, 6) === "GIF87a" || ascii(bytes, 0, 6) === "GIF89a") return { kinds: ["image"], format: "GIF" };
  if (ascii(bytes, 0, 5) === "%PDF-") return { kinds: ["pdf"], format: "PDF" };
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWith(bytes, [0x50, 0x4b, 0x05, 0x06])) {
    return { kinds: ["zip"], format: "ZIP" };
  }
  if (ascii(bytes, 0, 4) === "RIFF") {
    const type = ascii(bytes, 8, 4);
    if (type === "WEBP") return { kinds: ["image"], format: "WebP" };
    if (type === "WAVE") return { kinds: ["audio"], format: "WAV" };
    if (type === "AVI ") return { kinds: ["video"], format: "AVI" };
  }
  if (ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 4);
    if (brand === "avif" || brand === "avis") return { kinds: ["image"], format: "AVIF" };
    if (brand === "heic" || brand === "heix" || brand === "mif1") return { kinds: ["image"], format: "HEIC" };
    if (brand === "M4A " || brand === "M4B ") return { kinds: ["audio"], format: "M4A" };
    if (brand === "qt  ") return { kinds: ["video"], format: "MOV" };
    return { kinds: ["video"], format: "MP4" };
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return { kinds: ["video"], format: "WebM" };
  if (ascii(bytes, 0, 3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) {
    return { kinds: ["audio"], format: "MP3" };
  }
  if (ascii(bytes, 0, 4) === "OggS") return { kinds: ["audio"], format: "OGG" };
  if (ascii(bytes, 0, 4) === "fLaC") return { kinds: ["audio"], format: "FLAC" };
  if (startsWith(bytes, [0x42, 0x4d]) && bytes.length > 26 && bytes[14] >= 12) return { kinds: ["image"], format: "BMP" };
  if (startsWith(bytes, [0x00, 0x00, 0x01, 0x00])) return { kinds: ["image"], format: "ICO" };
  return null;
}

/** True when the bytes look like UTF-8 text rather than binary data. */
export function looksLikeText(bytes: Uint8Array): boolean {
  const sample = bytes.subarray(0, 4096);
  if (sample.includes(0)) return false;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(sample.length < bytes.length ? trimPartialUtf8(sample) : sample);
    return true;
  } catch {
    return false;
  }
}

/** Drops a multi-byte character cut off at the end of a sample so strict decoding doesn't fail on it. */
function trimPartialUtf8(bytes: Uint8Array): Uint8Array {
  let end = bytes.length;
  for (let i = 1; i <= 3 && end - i >= 0; i++) {
    const b = bytes[end - i];
    if ((b & 0xc0) === 0x80) continue;
    if (b >= 0xc0) end -= i;
    break;
  }
  return bytes.subarray(0, end);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const JWT_RE = /^[A-Za-z0-9_-]{2,}\.[A-Za-z0-9_-]{2,}\.[A-Za-z0-9_-]*$/;
const CRON_FIELD_RE = /^(\*|\?|[0-9A-Z]+(-[0-9A-Z]+)?)(\/\d+)?(,(\*|[0-9A-Z]+(-[0-9A-Z]+)?)(\/\d+)?)*$|^(L|LW|\d+W|\d+L|\d+#\d)$/i;
const CRON_NAME_RE = /^[0-9*?/,\-LW#]+$|^(MON|TUE|WED|THU|FRI|SAT|SUN|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/i;

function base64UrlToText(part: string): string {
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return atob(padded);
}

function isJwt(text: string): boolean {
  if (!JWT_RE.test(text)) return false;
  try {
    const header = JSON.parse(base64UrlToText(text.split(".")[0])) as unknown;
    return typeof header === "object" && header !== null && "alg" in header;
  } catch {
    return false;
  }
}

function isCron(text: string): boolean {
  const fields = text.split(/\s+/);
  if (fields.length < 5 || fields.length > 7) return false;
  if (!fields.some((f) => /[*?/]/.test(f))) return false;
  return fields.every((f) => CRON_FIELD_RE.test(f) && CRON_NAME_RE.test(f));
}

function isTimestamp(text: string): boolean {
  if (!/^\d{10}(\d{3})?$/.test(text)) return false;
  const ms = text.length === 13 ? Number(text) : Number(text) * 1000;
  // 2001-09-09 .. 2286-11-20: plain 10- or 13-digit numbers outside this range are rarely times.
  return ms >= 1e12 && ms < 1e13;
}

function isBase64(text: string): boolean {
  const compact = text.replace(/\s+/g, "");
  if (compact.length < 12 || compact.length % 4 !== 0) return false;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) return false;
  // Plain words are valid Base64 too; require something a sentence wouldn't have.
  return /[0-9+/=]/.test(compact) && /[a-z]/.test(compact) && /[A-Z]/.test(compact);
}

function isCsv(text: string): boolean {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "").slice(0, 6);
  if (lines.length < 2) return false;
  return [",", ";", "\t"].some((d) => {
    const counts = lines.map((l) => l.split(d).length - 1);
    return counts[0] >= 1 && counts.every((c) => c === counts[0]);
  });
}

function parseJson(text: string): unknown {
  if (!/^[[{]/.test(text)) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** Recognises common pasted values. Always ends with "text" so every input has a fallback. */
export function detectText(input: string): Detection {
  const text = input.trim();
  if (!text) return { kinds: [] };
  const kinds: InputKind[] = [];
  let format: string | undefined;

  if (text.includes("-----BEGIN CERTIFICATE-----")) {
    kinds.push("pem");
    format = "PEM";
  } else if (isJwt(text)) {
    kinds.push("jwt");
    format = "JWT";
  } else if (UUID_RE.test(text)) {
    kinds.push("uuid");
    format = "UUID";
  } else if (isTimestamp(text)) {
    kinds.push("timestamp");
    format = "Unix time";
  } else if (/^https?:\/\/\S+$/i.test(text) && URL.canParse(text)) {
    kinds.push("url");
    format = "URL";
  } else if (isCron(text)) {
    kinds.push("cron");
    format = "cron";
  } else {
    const json = parseJson(text);
    if (json !== undefined) {
      const log = (json as { log?: { entries?: unknown } }).log;
      if (log && Array.isArray(log.entries)) kinds.push("har");
      kinds.push("json");
      format = kinds[0] === "har" ? "HAR" : "JSON";
    } else if (isBase64(text)) {
      kinds.push("base64");
      format = "Base64";
    } else if (isCsv(text)) {
      kinds.push("csv");
      format = "CSV";
    }
  }
  kinds.push("text");
  return { kinds, format };
}

/** Detects a file from its first bytes, falling back to text detection for UTF-8 content. */
export function detectBytes(bytes: Uint8Array): Detection {
  const binary = sniffBytes(bytes);
  if (binary) return binary;
  if (!looksLikeText(bytes)) return { kinds: [] };
  const head = new TextDecoder().decode(bytes.subarray(0, 256 * 1024));
  const trimmed = head.trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(trimmed)) return { kinds: ["image", "text"], format: "SVG" };
  return detectText(head);
}

/** Reads enough of a file to detect it (whole file for small text, head for the rest). */
export async function detectFile(file: Blob): Promise<Detection> {
  const head = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer());
  return detectBytes(head);
}
