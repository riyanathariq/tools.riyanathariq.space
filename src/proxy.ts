import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage } from "@/i18n/config";
import { ISOLATED_SLUGS } from "@/registry/isolated";

/** Hubs of the old single-language catalogue (/?c=…) mapped to the new ones. */
const LEGACY_HUBS: Record<string, string> = {
  cloud: "cloud",
  encoding: "dev",
  crypto: "security",
  ids: "dev",
  data: "data",
  http: "dev",
  media: "image",
  documents: "pdf",
  indonesia: "indonesia",
  misc: "utilities",
};

const TOOL_PATH = /^\/(?:en|id)\/t\/([^/]+)\/?$/;

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = url;

  if (isLocale(pathname.split("/")[1])) {
    const slug = TOOL_PATH.exec(pathname)?.[1];
    if (slug && ISOLATED_SLUGS.includes(slug)) {
      // SharedArrayBuffer (multi-threaded WASM) needs cross-origin isolation. Only these routes get
      // it, because COEP blocks cross-origin resources such as Google profile pictures.
      const res = NextResponse.next();
      res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
      res.headers.set("Cross-Origin-Embedder-Policy", "require-corp");
      return res;
    }
    return NextResponse.next();
  }

  // Old tool URLs are indexed in English: move them permanently so they keep their ranking.
  if (pathname.startsWith("/t/")) {
    url.pathname = `/en${pathname}`;
    return NextResponse.redirect(url, 301);
  }

  // Everything else depends on the visitor (cookie, Accept-Language), so the redirect must not
  // be cached as permanent.
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const lang = isLocale(saved) ? saved : localeFromAcceptLanguage(request.headers.get("accept-language"));
  const hub = pathname === "/" ? LEGACY_HUBS[url.searchParams.get("c") ?? ""] : undefined;
  if (hub) {
    url.searchParams.delete("c");
    url.pathname = `/${lang}/c/${hub}`;
  } else {
    url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  }
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Never touch what nginx or next.config sends to the Go API (/api, /auth, /hook, /healthz),
  // Next internals, or files with an extension (public/, robots.txt, sitemap.xml, favicon.ico).
  matcher: ["/((?!(?:api|auth|hook)(?:/|$)|healthz$|_next/|.*\\.[A-Za-z0-9]+$).*)"],
};
