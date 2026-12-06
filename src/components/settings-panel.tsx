"use client";

import { Monitor, Moon, Sun, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { useLang, useT } from "@/i18n/client";
import { locales, localeNames } from "@/i18n/config";
import { chooseLocale } from "@/lib/locale-choice";
import { favoriteTools, recentTools } from "@/lib/recent-tools";
import { clearLocalData } from "@/lib/slug-store";
import { setTheme, useThemePreference, type ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-raised p-5">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-ink-muted">{hint}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors",
        active ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong text-ink hover:bg-sunken",
      )}
    >
      {children}
    </button>
  );
}

const THEMES: { id: ThemePreference; icon: typeof Sun }[] = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Monitor },
];

export function SettingsPanel() {
  const t = useT();
  const lang = useLang();
  const theme = useThemePreference();
  const { toast } = useToast();

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <div className="mb-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">{t("settings.title")}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t("settings.description")}</p>
      </div>

      <Section title={t("settings.appearance")}>
        <div role="group" aria-label={t("theme.label")} className="flex flex-wrap gap-2">
          {THEMES.map(({ id, icon: Icon }) => (
            <Choice key={id} active={theme === id} onClick={() => setTheme(id)}>
              <Icon className="size-4" aria-hidden="true" />
              {t(`theme.${id}`)}
            </Choice>
          ))}
        </div>
      </Section>

      <Section title={t("settings.language")} hint={t("settings.languageHint")}>
        <div role="group" aria-label={t("language.label")} className="flex flex-wrap gap-2">
          {locales.map((l) => (
            <Choice key={l} active={l === lang} onClick={() => l !== lang && chooseLocale(l)}>
              <span lang={l}>{localeNames[l]}</span>
            </Choice>
          ))}
        </div>
      </Section>

      <Section title={t("settings.data")} hint={t("settings.dataHint")}>
        <Button
          type="button"
          variant="outline"
          className="border-danger text-danger-ink hover:bg-danger-soft"
          onClick={() => {
            if (!window.confirm(t("settings.confirmClear"))) return;
            clearLocalData([favoriteTools, recentTools]);
            setTheme("system");
            toast(t("settings.cleared"));
          }}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          {t("settings.clearData")}
        </Button>
      </Section>
    </div>
  );
}
