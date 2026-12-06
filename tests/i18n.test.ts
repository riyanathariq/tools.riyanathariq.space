import { describe, expect, it } from "vitest";

import { locales } from "@/i18n/config";
import { getCategoryDict, getCommon } from "@/i18n/dictionaries";
import { interpolate, lookup } from "@/i18n/format";
import { CATEGORIES } from "@/registry";

type Tree = { [key: string]: unknown };

/** "a.b.c" paths of every leaf, with arrays counted as leaves. */
function leaves(node: unknown, prefix = ""): string[] {
  if (typeof node === "string" || Array.isArray(node)) return [prefix];
  return Object.entries(node as Tree).flatMap(([k, v]) => leaves(v, prefix ? `${prefix}.${k}` : k));
}

function emptyLeaves(node: unknown, prefix = ""): string[] {
  if (typeof node === "string") return node.trim() ? [] : [prefix];
  if (Array.isArray(node)) return node.some((s) => typeof s !== "string" || !s.trim()) ? [prefix] : [];
  return Object.entries(node as Tree).flatMap(([k, v]) => emptyLeaves(v, prefix ? `${prefix}.${k}` : k));
}




describe("dictionaries", () => {
  const [base, ...others] = locales;

  it("common has the same keys in every language", () => {
    const expected = leaves(getCommon(base)).sort();
    for (const lang of others) expect(leaves(getCommon(lang)).sort()).toEqual(expected);
  });

  it.each(CATEGORIES)("tools/%s has the same keys in every language", (category) => {
    const expected = leaves(getCategoryDict(base, category)).sort();
    for (const lang of others) expect(leaves(getCategoryDict(lang, category)).sort()).toEqual(expected);
  });

  it("has no empty strings", () => {
    for (const lang of locales) {
      expect(emptyLeaves(getCommon(lang))).toEqual([]);
      for (const category of CATEGORIES) expect(emptyLeaves(getCategoryDict(lang, category))).toEqual([]);
    }
  });

  it("uses the same {placeholders} in every language", () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
    const check = (a: unknown, b: unknown, path: string) => {
      for (const key of leaves(a)) {
        const x = lookup(a as never, key);
        const y = lookup(b as never, key);
        if (typeof x === "string" && typeof y === "string") {
          expect(placeholders(y), `${path}:${key}`).toBe(placeholders(x));
        }
      }
    };
    for (const lang of others) {
      check(getCommon(base), getCommon(lang), `${lang}/common`);
      for (const c of CATEGORIES) check(getCategoryDict(base, c), getCategoryDict(lang, c), `${lang}/tools/${c}`);
    }
  });
});

describe("format", () => {
  it("interpolates known placeholders and keeps unknown ones visible", () => {
    expect(interpolate("{n} of {total}", { n: 2, total: 5 })).toBe("2 of 5");
    expect(interpolate("Hi {name}", {})).toBe("Hi {name}");
  });

  it("looks up nested keys", () => {
    expect(lookup({ a: { b: "c" } }, "a.b")).toBe("c");
    expect(lookup({ a: "x" }, "a.b")).toBeUndefined();
  });
});
