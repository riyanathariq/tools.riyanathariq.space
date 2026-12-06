"use client";

import { ArrowRight, Download, RotateCcw } from "lucide-react";
import { useState } from "react";

import { useCatalog } from "@/components/catalog-provider";
import { useNavigate, useToolHref } from "@/components/nav-link";
import { CopyButton } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { setHandoff, type HandoffItem } from "@/lib/handoff";
import { cn } from "@/lib/utils";
import { getTool } from "@/registry";

export interface ResultBarProps {
  /** Engine slug whose `continueIn` targets are offered. */
  engine: string;
  onDownload?: () => void;
  downloadLabel?: string;
  /** Text for the Copy button. */
  copyValue?: string;
  /** Builds the item "Continue in" hands to the next tool. Omit to hide those buttons. */
  handoff?: () => HandoffItem | null | Promise<HandoffItem | null>;
  /** "Load another": clears the tool for new input. */
  onReset?: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Actions for a finished result. Sticks to the bottom of the screen on phones so Download is
 * always within reach; sits inline on wider screens.
 */
export function ResultBar({
  engine,
  onDownload,
  downloadLabel,
  copyValue,
  handoff,
  onReset,
  disabled = false,
  className,
}: ResultBarProps) {
  const t = useT();
  const catalog = useCatalog();
  const href = useToolHref();
  const navigate = useNavigate();
  const [handing, setHanding] = useState<string | null>(null);
  const targets = handoff ? (getTool(engine)?.continueIn ?? []) : [];

  const continueIn = async (slug: string) => {
    if (!handoff) return;
    setHanding(slug);
    try {
      const item = await handoff();
      if (!item) return;
      setHandoff(item);
      navigate(href(slug));
    } finally {
      setHanding(null);
    }
  };

  return (
    <div
      className={cn(
        "sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center gap-2 border-t border-line bg-surface/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur",
        "sm:static sm:mx-0 sm:rounded-2xl sm:border sm:bg-raised sm:px-3 sm:pb-3",
        className,
      )}
    >
      {onDownload ? (
        <Button type="button" onClick={onDownload} disabled={disabled}>
          <Download className="size-4" aria-hidden="true" />
          {downloadLabel ?? t("kit.result.download")}
        </Button>
      ) : null}
      {copyValue !== undefined ? <CopyButton value={copyValue} /> : null}
      {targets.length ? (
        <div role="group" aria-label={t("kit.result.continueIn")} className="flex flex-wrap items-center gap-2">
          <span className="hidden text-xs font-medium text-ink-muted sm:inline" aria-hidden="true">
            {t("kit.result.continueIn")}
          </span>
          {targets.map((slug) => (
            <Button
              key={slug}
              type="button"
              variant="outline"
              disabled={disabled || handing !== null}
              onClick={() => void continueIn(slug)}
            >
              {catalog.get(slug)?.name ?? slug}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ))}
        </div>
      ) : null}
      {onReset ? (
        <Button
          type="button"
          variant="ghost"
          className="ml-auto px-3 sm:px-4"
          aria-label={t("kit.result.another")}
          title={t("kit.result.another")}
          onClick={onReset}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t("kit.result.another")}</span>
        </Button>
      ) : null}
    </div>
  );
}
