"use client";

import { Moon, Sun } from "lucide-react";

import { useT } from "@/i18n/client";
import { setTheme, useEffectiveTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  const theme = useEffectiveTheme();
  const next = theme === "dark" ? "light" : "dark";
  const label = t("theme.switchTo", { theme: t(`theme.${next}`).toLowerCase() });

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(next)}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-sunken hover:text-ink",
        className,
      )}
    >
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
