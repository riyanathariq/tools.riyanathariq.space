"use client";

import { useEffect, useState } from "react";

import { useT } from "@/i18n/client";
import type { PresetState, ToolComponent } from "@/registry";
import { loadTool } from "@/registry/loaders";

/** Loads the engine's code on demand (one chunk per engine) and renders it with the preset state. */
export function ToolPageClient({ engine, preset }: { engine: string; preset?: PresetState }) {
  const t = useT();
  const [loaded, setLoaded] = useState<{ engine: string; Comp: ToolComponent } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadTool(engine)
      .then((Comp) => {
        if (!cancelled) setLoaded({ engine, Comp });
      })
      .catch((err: unknown) => {
        console.error(err);
        if (!cancelled) setFailed(engine);
      });
    return () => {
      cancelled = true;
    };
  }, [engine]);

  if (failed === engine) {
    return (
      <p role="alert" data-tool-state="error" className="rounded-xl border border-danger bg-danger-soft px-4 py-3 text-sm text-danger-ink">
        {t("tool.loadFailed")}
      </p>
    );
  }

  if (!loaded || loaded.engine !== engine) {
    return (
      <div data-tool-state="loading" className="flex min-h-[20rem] items-center justify-center">
        <p className="animate-pulse text-sm text-ink-faint">{t("tool.loading")}</p>
      </div>
    );
  }

  const { Comp } = loaded;
  return (
    <div data-tool-state="ready" className="contents">
      <Comp preset={preset} />
    </div>
  );
}
