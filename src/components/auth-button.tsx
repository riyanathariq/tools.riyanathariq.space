"use client";

import { LogIn, LogOut } from "lucide-react";
import { useSyncExternalStore } from "react";

import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { loginWithGoogle } from "@/lib/api";

const noop = () => () => {};

export function AuthButton() {
  const t = useT();
  const { user, logout } = useAuth();
  // Isolated pages (COEP require-corp) block the Google-hosted picture; skip it there.
  const isolated = useSyncExternalStore(noop, () => globalThis.crossOriginIsolated === true, () => false);

  if (user === undefined) {
    return <span className="text-xs text-ink-faint">…</span>;
  }

  if (!user) {
    return (
      <Button
        type="button"
        variant="outline"
        className="h-9 min-h-9 shrink-0 px-3"
        aria-label={t("auth.signIn")}
        onClick={() => loginWithGoogle(window.location.pathname)}
      >
        <LogIn className="size-4" />
        <span className="hidden sm:inline">{t("auth.signIn")}</span>
      </Button>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      {user.picture && !isolated ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.picture}
          alt=""
          className="size-8 shrink-0 rounded-full border border-line-strong"
          referrerPolicy="no-referrer"
        />
      ) : null}
      <span className="hidden max-w-[9rem] truncate text-xs text-ink-muted md:inline">{user.email}</span>
      <Button
        type="button"
        variant="ghost"
        className="h-9 min-h-9 shrink-0 px-2.5"
        aria-label={t("auth.signOut")}
        onClick={() => void logout()}
      >
        <LogOut className="size-4" />
      </Button>
    </div>
  );
}
