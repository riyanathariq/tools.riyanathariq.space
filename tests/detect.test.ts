import { describe, expect, it } from "vitest";

import { detectBytes, detectText, sniffBytes } from "@/lib/detect";

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(parts.flatMap((p) => (typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p)));

describe("sniffBytes", () => {
  it.each([
    ["PNG", bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])],
    ["JPEG", bytes([0xff, 0xd8, 0xff, 0xe0])],
    ["GIF", bytes("GIF89a", [1, 0])],
    ["WebP", bytes("RIFF", [0, 0, 0, 0], "WEBPVP8 ")],
    ["AVIF", bytes([0, 0, 0, 0x1c], "ftypavif")],
    ["PDF", bytes("%PDF-1.7\n")],
    ["ZIP", bytes([0x50, 0x4b, 0x03, 0x04, 0x14])],
    ["WAV", bytes("RIFF", [0, 0, 0, 0], "WAVEfmt ")],
    ["MP3", bytes("ID3", [4, 0])],
    ["MP4", bytes([0, 0, 0, 0x20], "ftypisom")],
    ["WebM", bytes([0x1a, 0x45, 0xdf, 0xa3, 0x01])],
  ])("recognises %s", (format, data) => {
    expect(sniffBytes(data)?.format).toBe(format);
  });

  it("maps formats to input kinds", () => {
    expect(sniffBytes(bytes("%PDF-1.4"))?.kinds).toEqual(["pdf"]);
    expect(sniffBytes(bytes([0, 0, 0, 0x20], "ftypM4A "))?.kinds).toEqual(["audio"]);
    expect(sniffBytes(bytes([0x1a, 0x45, 0xdf, 0xa3]))?.kinds).toEqual(["video"]);
  });

  it("returns null for text and unknown bytes", () => {
    expect(sniffBytes(bytes("hello world"))).toBeNull();
  });
});

describe("detectBytes", () => {
  it("reads text files with text detection", () => {
    expect(detectBytes(new TextEncoder().encode('{"a":1}')).kinds).toEqual(["json", "text"]);
    expect(detectBytes(new TextEncoder().encode("a,b\n1,2\n3,4")).kinds).toEqual(["csv", "text"]);
  });

  it("recognises SVG as an image", () => {
    const svg = new TextEncoder().encode('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    expect(detectBytes(svg)).toEqual({ kinds: ["image", "text"], format: "SVG" });
  });

  it("gives up on binary it does not know", () => {
    expect(detectBytes(bytes([0, 1, 2, 3, 0, 255])).kinds).toEqual([]);
  });
});

describe("detectText", () => {
  const jwt =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

  it.each([
    ["jwt", jwt],
    ["uuid", "550e8400-e29b-41d4-a716-446655440000"],
    ["timestamp", "1700000000"],
    ["timestamp", "1700000000000"],
    ["url", "https://example.com/path?q=1"],
    ["cron", "*/5 * * * *"],
    ["cron", "0 9 * * MON-FRI"],
    ["json", '{"name": "Ada", "tags": [1, 2]}'],
    ["har", '{"log": {"version": "1.2", "entries": []}}'],
    ["base64", "SGVsbG8sIFdvcmxkIQ=="],
    ["csv", "name;age\nAda;36\nAlan;41"],
    ["pem", "-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----"],
  ])("recognises %s", (kind, text) => {
    expect(detectText(text).kinds[0]).toBe(kind);
  });

  it("falls back to plain text", () => {
    expect(detectText("Just a sentence, nothing special.").kinds).toEqual(["text"]);
    expect(detectText("hello").kinds).toEqual(["text"]);
    expect(detectText("1 2 3 4 5").kinds).toEqual(["text"]);
    expect(detectText("12345").kinds).toEqual(["text"]);
  });

  it("returns nothing for empty input", () => {
    expect(detectText("   ").kinds).toEqual([]);
  });
});
