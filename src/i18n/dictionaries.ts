import enBusiness from "@/i18n/en/tools/business";
import enCloud from "@/i18n/en/tools/cloud";
import enCommon from "@/i18n/en/common";
import enData from "@/i18n/en/tools/data";
import enDesign from "@/i18n/en/tools/design";
import enDev from "@/i18n/en/tools/dev";
import enFiles from "@/i18n/en/tools/files";
import enImage from "@/i18n/en/tools/image";
import enIndonesia from "@/i18n/en/tools/indonesia";
import enMedia from "@/i18n/en/tools/media";
import enPdf from "@/i18n/en/tools/pdf";
import enSecurity from "@/i18n/en/tools/security";
import enSocial from "@/i18n/en/tools/social";
import enText from "@/i18n/en/tools/text";
import enUtilities from "@/i18n/en/tools/utilities";
import idBusiness from "@/i18n/id/tools/business";
import idCloud from "@/i18n/id/tools/cloud";
import idCommon from "@/i18n/id/common";
import idData from "@/i18n/id/tools/data";
import idDesign from "@/i18n/id/tools/design";
import idDev from "@/i18n/id/tools/dev";
import idFiles from "@/i18n/id/tools/files";
import idImage from "@/i18n/id/tools/image";
import idIndonesia from "@/i18n/id/tools/indonesia";
import idMedia from "@/i18n/id/tools/media";
import idPdf from "@/i18n/id/tools/pdf";
import idSecurity from "@/i18n/id/tools/security";
import idSocial from "@/i18n/id/tools/social";
import idText from "@/i18n/id/tools/text";
import idUtilities from "@/i18n/id/tools/utilities";
import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";
import type { CategoryDict, Messages, PresetText, ToolText } from "@/i18n/types";
import type { CatalogEntry } from "@/lib/catalog";
import { resolveSlug, tools, type Category } from "@/registry";

/**
 * Server-side access to every dictionary. Client components never import this file: pages pass
 * only what the screen needs (common strings, the catalogue, one tool's UI strings).
 */
const dictionaries: Record<Locale, { common: CommonDict; tools: Record<Category, CategoryDict> }> = {
  en: { common: enCommon, tools: {
    dev: enDev,
    data: enData,
    text: enText,
    image: enImage,
    pdf: enPdf,
    design: enDesign,
    security: enSecurity,
    utilities: enUtilities,
    files: enFiles,
    media: enMedia,
    business: enBusiness,
    social: enSocial,
    indonesia: enIndonesia,
    cloud: enCloud,
  } },
  id: { common: idCommon, tools: {
    dev: idDev,
    data: idData,
    text: idText,
    image: idImage,
    pdf: idPdf,
    design: idDesign,
    security: idSecurity,
    utilities: idUtilities,
    files: idFiles,
    media: idMedia,
    business: idBusiness,
    social: idSocial,
    indonesia: idIndonesia,
    cloud: idCloud,
  } },
};

export type CommonDict = typeof enCommon;

export function getCommon(lang: Locale): CommonDict {
  return dictionaries[lang].common;
}

export function getCategoryDict(lang: Locale, category: Category): CategoryDict {
  return dictionaries[lang].tools[category];
}

/** Name, description, info, keywords and UI strings of an engine. */
export function getToolText(lang: Locale, engineSlug: string): ToolText {
  const hit = resolveSlug(engineSlug);
  const text = hit && dictionaries[lang].tools[hit.tool.category].tools[engineSlug];
  if (!text) throw new Error(`No ${lang} text for tool "${engineSlug}"`);
  return text;
}

/** Text of an engine or preset slug, as shown in headers, cards and metadata. */
export function getSlugText(lang: Locale, slug: string): PresetText & { info: string; keywords: string[] } {
  const hit = resolveSlug(slug);
  if (!hit) throw new Error(`Unknown slug "${slug}"`);
  const engine = getToolText(lang, hit.tool.slug);
  if (!hit.preset) return engine;
  const preset = dictionaries[lang].tools[hit.tool.category].presets[slug];
  if (!preset) throw new Error(`No ${lang} text for preset "${slug}"`);
  return { ...preset, info: engine.info, keywords: [...(preset.keywords ?? []), ...engine.keywords] };
}

export function getToolMessages(lang: Locale, engineSlug: string): Messages {
  return getToolText(lang, engineSlug).ui;
}

/**
 * Compact search index for the current language. `search` also holds the other language's
 * names and keywords so "pisah pdf" finds PDF Split on /en and "split" finds it on /id.
 */
export function getCatalog(lang: Locale): CatalogEntry[] {
  const entries: CatalogEntry[] = [];
  for (const tool of tools) {
    const slugs = [tool.slug, ...(tool.presets ?? []).map((p) => p.slug)];
    for (const slug of slugs) {
      const own = getSlugText(lang, slug);
      const haystack = [slug, tool.category, ...(tool.tags ?? [])];
      for (const other of locales) {
        const text = getSlugText(other, slug);
        haystack.push(text.name, ...text.keywords);
        if (other === lang) haystack.push(text.description);
      }
      entries.push({
        slug,
        engine: tool.slug,
        name: own.name,
        description: own.description,
        search: haystack.join(" ").toLowerCase(),
      });
    }
  }
  return entries;
}


