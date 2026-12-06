import { describe, expect, it } from "vitest";

import { localeFromAcceptLanguage, switchLocalePath } from "@/i18n/config";
import { formatBytes, matchesAccept, renameExtension } from "@/lib/files";

describe("localeFromAcceptLanguage", () => {
  it.each([
    [null, "en"],
    ["", "en"],
    ["id-ID,id;q=0.9,en-US;q=0.8", "id"],
    ["en-US,en;q=0.9,id;q=0.8", "en"],
    ["fr-FR,fr;q=0.9", "en"],
    ["fr-FR,fr;q=0.9,id;q=0.5", "id"],
    ["en;q=0.2,id;q=0.7", "id"],
    ["in-ID", "id"],
    ["id;q=0", "en"],
  ])("%s → %s", (header, expected) => {
    expect(localeFromAcceptLanguage(header)).toBe(expected);
  });
});

describe("switchLocalePath", () => {
  it("swaps or adds the language segment", () => {
    expect(switchLocalePath("/en/t/jwt", "id")).toBe("/id/t/jwt");
    expect(switchLocalePath("/id", "en")).toBe("/en");
    expect(switchLocalePath("/t/jwt", "id")).toBe("/id/t/jwt");
  });
});

describe("files", () => {
  it("matches accept rules like the browser", () => {
    const png = { name: "a.PNG", type: "image/png" };
    expect(matchesAccept(png, "image/*")).toBe(true);
    expect(matchesAccept(png, ".png")).toBe(true);
    expect(matchesAccept(png, "application/pdf,.pdf")).toBe(false);
    expect(matchesAccept({ name: "doc.pdf", type: "" }, "application/pdf,.pdf")).toBe(true);
    expect(matchesAccept(png, "")).toBe(true);
  });

  it("formats sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.00 MB");
  });

  it("renames extensions", () => {
    expect(renameExtension("photo.jpeg", "png")).toBe("photo.png");
    expect(renameExtension("noext", "webp")).toBe("noext.webp");
  });
});
