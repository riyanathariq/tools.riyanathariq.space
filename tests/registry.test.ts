import { describe, expect, it } from "vitest";

import { locales } from "@/i18n/config";
import { getCatalog, getSlugText, getToolText } from "@/i18n/dictionaries";
import { searchCatalog } from "@/lib/catalog";
import { ISOLATED_SLUGS } from "@/registry/isolated";
import { loaders } from "@/registry/loaders";
import { allSlugs, CATEGORIES, getTool, INPUT_KINDS, isIsolatedSlug, resolveSlug, tools } from "@/registry";

const RESERVED = new Set(["favorites", "recent", "settings"]);

describe("registry", () => {
  it("has unique, URL-safe slugs across engines and presets", () => {
    const slugs = tools.flatMap((t) => [t.slug, ...(t.presets ?? []).map((p) => p.slug)]);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(RESERVED.has(slug)).toBe(false);
    }
    expect(allSlugs()).toHaveLength(slugs.length);
  });

  it("keeps the 49 tools that existed before phase 0", () => {
    expect(tools.length).toBeGreaterThanOrEqual(49);
  });

  it("resolves every preset to its engine", () => {
    for (const tool of tools) {
      for (const preset of tool.presets ?? []) {
        expect(resolveSlug(preset.slug)).toEqual({ tool, preset });
        expect(getTool(preset.slug)).toBeUndefined();
      }
      expect(getTool(tool.slug)).toBe(tool);
    }
  });

  it("uses known categories, tags and input kinds", () => {
    for (const tool of tools) {
      expect(CATEGORIES).toContain(tool.category);
      for (const tag of tool.tags ?? []) expect(CATEGORIES).toContain(tag);
      for (const kind of [...(tool.accepts ?? []), ...(tool.produces ?? [])]) expect(INPUT_KINDS).toContain(kind);
      expect(tool.icon.length).toBeGreaterThan(0);
    }
  });

  it("only offers Continue in targets that can take the result", () => {
    for (const tool of tools) {
      for (const target of tool.continueIn ?? []) {
        const hit = resolveSlug(target);
        expect(hit, `${tool.slug} → ${target}`).toBeDefined();
        const accepts = hit!.tool.accepts ?? [];
        expect(tool.produces?.some((k) => accepts.includes(k)), `${tool.slug} → ${target}`).toBe(true);
      }
    }
  });

  it("has text for every engine and preset in every language", () => {
    for (const lang of locales) {
      for (const slug of allSlugs()) {
        const text = getSlugText(lang, slug);
        expect(text.name.trim(), `${lang}:${slug}`).not.toBe("");
        expect(text.description.trim(), `${lang}:${slug}`).not.toBe("");
      }
      for (const tool of tools) expect(getToolText(lang, tool.slug).info.trim()).not.toBe("");
    }
  });

  it("has a code loader for every engine and nothing else", () => {
    expect(Object.keys(loaders).sort()).toEqual(tools.map((t) => t.slug).sort());
  });

  it("lists exactly the isolated slugs for the proxy", () => {
    const expected = allSlugs().filter(isIsolatedSlug).sort();
    expect([...ISOLATED_SLUGS].sort()).toEqual(expected);
  });
});

describe("catalog search", () => {
  it("shows engines only for an empty query", () => {
    const entries = getCatalog("en");
    expect(searchCatalog(entries, "").every((e) => e.slug === e.engine)).toBe(true);
  });

  it("finds tools by words from the other language", () => {
    const id = getCatalog("id");
    expect(searchCatalog(id, "merge").map((e) => e.slug)).toContain("pdf-merge");
    const en = getCatalog("en");
    expect(searchCatalog(en, "gabung").map((e) => e.slug)).toContain("pdf-merge");
  });

  it("finds presets and ranks name matches first", () => {
    const results = searchCatalog(getCatalog("en"), "png");
    expect(results.map((e) => e.slug)).toContain("jpg-to-png");
    const first = results[0];
    expect(first.name.toLowerCase()).toContain("png");
  });
});
