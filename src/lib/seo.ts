import type { Metadata } from "next";

import { defaultLocale, locales, ogLocales, type Locale } from "@/i18n/config";
import { siteConfig } from "@/lib/site";

function truncate(text: string, max: number): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

/** Absolute URL of a path in a language: ("id", "/t/jwt") → https://…/id/t/jwt. */
export function localeUrl(lang: Locale, path = ""): string {
  return `${siteConfig.url}/${lang}${path}`;
}

/** hreflang links for a path that exists in every language, with English as x-default. */
export function languageAlternates(path = ""): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = localeUrl(l, path);
  languages["x-default"] = localeUrl(defaultLocale, path);
  return languages;
}

/** Shared metadata for a localized page. `path` excludes the /{lang} prefix. */
export function pageMetadata({
  lang,
  path,
  title,
  description,
  keywords,
  absoluteTitle = false,
  index = true,
}: {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  absoluteTitle?: boolean;
  index?: boolean;
}): Metadata {
  const url = localeUrl(lang, path);
  const desc = truncate(description, 160);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    keywords,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      url,
      title,
      description: desc,
      siteName: siteConfig.shortName,
      locale: ogLocales[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => ogLocales[l]),
    },
    twitter: { card: "summary", title, description: desc },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
  };
}

/** Search-friendly tool title (~60 chars). */
export function toolSeoTitle(name: string, lang: Locale): string {
  const suffix = lang === "id" ? " Online Gratis" : " Online — Free Tool";
  return name.length + suffix.length <= 60 ? `${name}${suffix}` : truncate(name, 60);
}

export function toolJsonLd({
  lang,
  slug,
  name,
  description,
  keywords,
}: {
  lang: Locale;
  slug: string;
  name: string;
  description: string;
  keywords: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: localeUrl(lang, `/t/${slug}`),
    inLanguage: lang,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: siteConfig.author, url: siteConfig.authorUrl },
    isAccessibleForFree: true,
    keywords: keywords.join(", "),
  };
}

export function homeJsonLd({
  lang,
  name,
  description,
  tools,
}: {
  lang: Locale;
  name: string;
  description: string;
  tools: { slug: string; name: string; description: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: localeUrl(lang),
    inLanguage: lang,
    description,
    author: { "@type": "Person", name: siteConfig.author, url: siteConfig.authorUrl },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.name,
        url: localeUrl(lang, `/t/${tool.slug}`),
        description: tool.description,
      })),
    },
  };
}
