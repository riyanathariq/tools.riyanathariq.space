import business from "@/registry/categories/business";
import cloud from "@/registry/categories/cloud";
import data from "@/registry/categories/data";
import design from "@/registry/categories/design";
import dev from "@/registry/categories/dev";
import files from "@/registry/categories/files";
import image from "@/registry/categories/image";
import indonesia from "@/registry/categories/indonesia";
import media from "@/registry/categories/media";
import pdf from "@/registry/categories/pdf";
import security from "@/registry/categories/security";
import social from "@/registry/categories/social";
import text from "@/registry/categories/text";
import utilities from "@/registry/categories/utilities";
import {
  CATEGORIES,
  type Category,
  type InputKind,
  type PresetMeta,
  type ToolMeta,
} from "@/registry/types";

export * from "@/registry/types";

const byCategory: Record<Category, ToolMeta[]> = {
  dev,
  data,
  text,
  image,
  pdf,
  design,
  security,
  utilities,
  files,
  media,
  business,
  social,
  indonesia,
  cloud,
};

/** Every engine, in catalogue order. */
export const tools: ToolMeta[] = CATEGORIES.flatMap((c) => byCategory[c]);

/** A URL slug resolved to its engine, plus the preset when the slug names one. */
export type ResolvedSlug = { tool: ToolMeta; preset?: PresetMeta };

const slugIndex = new Map<string, ResolvedSlug>();
for (const tool of tools) {
  slugIndex.set(tool.slug, { tool });
  for (const preset of tool.presets ?? []) slugIndex.set(preset.slug, { tool, preset });
}

export function resolveSlug(slug: string): ResolvedSlug | undefined {
  return slugIndex.get(slug);
}

export function getTool(slug: string): ToolMeta | undefined {
  const hit = slugIndex.get(slug);
  return hit && !hit.preset ? hit.tool : undefined;
}

/** Engine and preset slugs, engines first within each engine. */
export function allSlugs(): string[] {
  return [...slugIndex.keys()];
}

/** Engines whose primary hub or tags include the category. */
export function toolsInCategory(category: Category): ToolMeta[] {
  return tools.filter((t) => t.category === category || t.tags?.includes(category));
}

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

/** True when the slug (engine or preset) must be served cross-origin isolated. */
export function isIsolatedSlug(slug: string): boolean {
  return Boolean(slugIndex.get(slug)?.tool.route?.isolated);
}

/** Engines that pick up any of the given kinds from the handoff slot, most specific match first. */
export function toolsAccepting(kinds: InputKind[]): ToolMeta[] {
  const rank = (t: ToolMeta) => {
    const i = kinds.findIndex((k) => t.accepts?.includes(k));
    return i === -1 ? Infinity : i;
  };
  return tools.filter((t) => rank(t) !== Infinity).sort((a, b) => rank(a) - rank(b));
}
