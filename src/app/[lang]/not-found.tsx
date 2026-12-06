"use client";

import { NavLink } from "@/components/nav-link";
import { useLang, useT } from "@/i18n/client";

export default function NotFound() {
  const t = useT();
  const lang = useLang();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <p className="font-mono text-sm text-ink-faint">404</p>
      <h1 className="text-2xl font-bold tracking-tight text-ink">{t("notFound.title")}</h1>
      <p className="max-w-md text-sm text-ink-muted">{t("notFound.body")}</p>
      <NavLink
        href={`/${lang}`}
        className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-hover"
      >
        {t("notFound.back")}
      </NavLink>
    </div>
  );
}
