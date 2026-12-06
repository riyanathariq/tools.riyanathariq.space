import type { MetadataRoute } from "next";

import { locales } from "@/i18n/config";
import { languageAlternates, localeUrl } from "@/lib/seo";
import { allSlugs, CATEGORIES, resolveSlug, toolsInCategory } from "@/registry";

/** Every indexable page in both languages, each entry listing its hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    ...CATEGORIES.filter((c) => toolsInCategory(c).length > 0).map((c) => ({
      path: `/c/${c}`,
      priority: 0.6,
      changeFrequency: "weekly" as const,
    })),
    ...allSlugs().map((slug) => {
      const hit = resolveSlug(slug)!;
      return {
        path: `/t/${slug}`,
        priority: hit.preset ? 0.6 : hit.tool.cloud ? 0.8 : 0.7,
        changeFrequency: "monthly" as const,
      };
    }),
  ];
  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: localeUrl(lang, page.path),
      lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages: languageAlternates(page.path) },
    })),
  );
}
