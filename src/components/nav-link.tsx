"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useSyncExternalStore, type ComponentProps } from "react";

import { useLang } from "@/i18n/client";
import { isIsolatedSlug } from "@/registry";

const noop = () => () => {};

/** True when this document was served with COOP/COEP. Soft navigation would keep that isolation. */
function useDocumentIsolated(): boolean {
  return useSyncExternalStore(noop, () => globalThis.crossOriginIsolated === true, () => false);
}

function slugOf(href: string): string | undefined {
  const match = /^\/[a-z]{2}\/t\/([^/?#]+)/.exec(href);
  return match?.[1];
}

/**
 * Isolated tool routes get COOP/COEP headers only on a real page load, and leaving one by soft
 * navigation would carry its isolation along. Both cases use a full navigation.
 */
function useNeedsHardNav() {
  const isolatedDoc = useDocumentIsolated();
  return useCallback(
    (href: string) => {
      const slug = slugOf(href);
      return isolatedDoc || (slug !== undefined && isIsolatedSlug(slug));
    },
    [isolatedDoc],
  );
}

/** /{lang}/t/{slug} in the current language. */
export function useToolHref() {
  const lang = useLang();
  return useCallback((slug: string) => `/${lang}/t/${slug}`, [lang]);
}

/** Link that switches to a full page load when isolation requires it. */
export function NavLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const hard = useNeedsHardNav()(href);
  if (hard) {
    const { prefetch: _prefetch, replace: _replace, scroll: _scroll, ...rest } = props;
    void _prefetch;
    void _replace;
    void _scroll;
    return <a href={href} {...rest} />;
  }
  return <Link href={href} {...props} />;
}

/** router.push with the same isolation rule as NavLink. */
export function useNavigate() {
  const router = useRouter();
  const needsHard = useNeedsHardNav();
  return useCallback(
    (href: string) => {
      if (needsHard(href)) window.location.assign(href);
      else router.push(href);
    },
    [router, needsHard],
  );
}
