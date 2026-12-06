/** Locale settings shared by the proxy, server pages and client components. Keep it dependency-free. */
export const locales = ["en", "id"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Cookie holding the language the visitor picked (header switcher or Settings). */
export const LOCALE_COOKIE = "tl-lang";

export const localeNames: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
};

export const ogLocales: Record<Locale, string> = {
  en: "en_US",
  id: "id_ID",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "id";
}

/** Picks the best supported locale from an Accept-Language header, falling back to English. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return defaultLocale;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of ranked) {
    const base = tag.split("-")[0];
    // "in" is the legacy ISO code for Indonesian that some Android builds still send.
    if (base === "id" || base === "in") return "id";
    if (base === "en") return "en";
  }
  return defaultLocale;
}

/** Same path in another language: /en/t/jwt → /id/t/jwt. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}
