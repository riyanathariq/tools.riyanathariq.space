"use client";

import { Languages } from "lucide-react";

import { useLang, useT } from "@/i18n/client";
import { locales, localeNames } from "@/i18n/config";
import { chooseLocale } from "@/lib/locale-choice";
import { cn } from "@/lib/utils";

/** EN | ID toggle in the header. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useT();
  const lang = useLang();
  return (
    <div role="group" aria-label={t("language.label")} className={cn("flex items-center rounded-xl border border-line-strong p-0.5", className)}>
      <Languages className="mx-1.5 hidden size-4 text-ink-faint sm:block" aria-hidden="true" />
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === lang}
          aria-label={localeNames[l]}
          title={localeNames[l]}
          onClick={() => {
            if (l !== lang) chooseLocale(l);
          }}
          className={cn(
            "inline-flex h-8 min-w-9 items-center justify-center rounded-lg px-1.5 font-mono text-xs font-semibold uppercase transition-colors",
            l === lang ? "bg-accent-soft text-accent-ink" : "text-ink-muted hover:bg-sunken hover:text-ink",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
