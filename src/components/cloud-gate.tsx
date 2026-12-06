"use client";

import { Crown, LogIn } from "lucide-react";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";
import { useCatalog } from "@/components/catalog-provider";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { loginWithGoogle } from "@/lib/api";

/** Shows the children only to signed-in users; premium tools wrap their UI in it. */
export function CloudGate({ children, slug }: { children: ReactNode; slug: string }) {
  const { user } = useAuth();
  const t = useT();
  const name = useCatalog().get(slug)?.name ?? slug;

  if (user === undefined) {
    return (
      <div className="flex min-h-[16rem] items-center justify-center rounded-2xl border border-line bg-raised px-4">
        <p className="animate-pulse text-sm text-ink-faint">{t("auth.checking")}</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-line-strong bg-raised px-4 py-12 text-center sm:px-6 sm:py-16">
        <div className="inline-flex size-12 items-center justify-center rounded-2xl border border-premium bg-premium-soft text-premium-ink">
          <Crown className="size-6" aria-hidden="true" />
        </div>
        <div className="max-w-md space-y-2">
          <h2 className="text-lg font-semibold text-ink">{t("auth.gateTitle", { name })}</h2>
          <p className="text-sm leading-relaxed text-ink-muted">{t("auth.gateBody")}</p>
        </div>
        <Button
          type="button"
          className="w-full max-w-xs sm:w-auto"
          onClick={() => loginWithGoogle(window.location.pathname)}
        >
          <LogIn className="size-4" aria-hidden="true" />
          {t("auth.signInWithGoogle")}
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
