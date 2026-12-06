import { LOCALE_COOKIE, switchLocalePath, type Locale } from "@/i18n/config";

/** Remembers the language for the proxy's redirects and loads the same page in it. */
export function chooseLocale(lang: Locale): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  const { pathname, search, hash } = window.location;
  // Full load: the root layout (and <html lang>) changes with the language.
  window.location.assign(switchLocalePath(pathname, lang) + search + hash);
}
