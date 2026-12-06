"use client";

import { Check, Copy, Download, Info, Star, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { favoriteTools } from "@/lib/recent-tools";
import { copyText, downloadText, cn } from "@/lib/utils";

export function Panel({
  title,
  actions,
  children,
  className,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-raised",
        className,
      )}
    >
      <header className="flex min-h-11 items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">{title}</h2>
        {actions ? <div className="flex items-center gap-1.5">{actions}</div> : null}
      </header>
      <div className="min-h-0 flex-1 p-3">{children}</div>
    </section>
  );
}

export function CopyButton({ value }: { value: string }) {
  const t = useT();
  const [ok, setOk] = useState(false);
  const { toast } = useToast();
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-9 min-h-9 px-2.5"
      onClick={async () => {
        await copyText(value);
        setOk(true);
        toast(t("actions.copiedToast"));
        setTimeout(() => setOk(false), 1200);
      }}
      aria-label={t("actions.copy")}
    >
      {ok ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
      <span className="sr-only sm:not-sr-only sm:inline">{ok ? t("actions.copied") : t("actions.copy")}</span>
    </Button>
  );
}

export function DownloadButton({
  value,
  filename,
}: {
  value: string;
  filename: string;
}) {
  const t = useT();
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-9 min-h-9 px-2.5"
      onClick={() => downloadText(filename, value)}
      aria-label={t("actions.download")}
    >
      <Download className="size-4" />
      <span className="sr-only sm:not-sr-only sm:inline">{t("actions.download")}</span>
    </Button>
  );
}

export function ClearButton({ onClick }: { onClick: () => void }) {
  const t = useT();
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-9 min-h-9 px-2.5"
      onClick={onClick}
      aria-label={t("actions.clear")}
    >
      <Trash2 className="size-4" />
      <span className="sr-only sm:not-sr-only sm:inline">{t("actions.clear")}</span>
    </Button>
  );
}

export function TextIO({
  input,
  output,
  onInputChange,
  onClear,
  outputFilename = "output.txt",
  inputLabel,
  outputLabel,
  error,
  options,
}: {
  input: string;
  output: string;
  onInputChange: (v: string) => void;
  onClear: () => void;
  outputFilename?: string;
  inputLabel?: string;
  outputLabel?: string;
  error?: string | null;
  options?: ReactNode;
}) {
  const t = useT();
  inputLabel ??= t("actions.input");
  outputLabel ??= t("actions.output");
  return (
    <div className="flex h-full min-h-[28rem] flex-col gap-3">
      {options ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
          {options}
        </div>
      ) : null}
      {error ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
          {error}
        </p>
      ) : null}
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Panel title={inputLabel} actions={<ClearButton onClick={onClear} />}>
          <Textarea
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder={t("actions.inputPlaceholder")}
            aria-label={inputLabel}
            className="min-h-[16rem] lg:min-h-[22rem]"
          />
        </Panel>
        <Panel
          title={outputLabel}
          actions={
            <>
              <CopyButton value={output} />
              <DownloadButton value={output} filename={outputFilename} />
            </>
          }
        >
          <Textarea
            value={output}
            readOnly
            placeholder={t("actions.outputPlaceholder")}
            aria-label={outputLabel}
            className="min-h-[16rem] lg:min-h-[22rem]"
          />
        </Panel>
      </div>
    </div>
  );
}

/** Tool page header: name, favorite star and the (i) help popover. Rendered by the page, not by tools. */
export function ToolHeader({
  name,
  description,
  info,
  slug,
  parent,
}: {
  name: string;
  description: string;
  info: string;
  /** Engine or preset slug the star saves. */
  slug: string;
  /** For presets: the engine's name, shown as a small eyebrow. */
  parent?: string;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const favorites = favoriteTools.useSlugs();
  const starred = favorites.includes(slug);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointer = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <div className="mb-5" ref={rootRef}>
      {parent ? (
        <p className="mb-1 font-mono text-[11px] font-medium tracking-[0.14em] text-accent-ink uppercase">
          {t("tool.presetOf", { name: parent })}
        </p>
      ) : null}
      <div className="flex items-start gap-1">
        <h1 className="mr-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{name}</h1>
        <button
          type="button"
          className="mt-0.5 inline-flex size-10 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sunken hover:text-premium"
          aria-label={starred ? t("tool.unfavorite") : t("tool.favorite")}
          aria-pressed={starred}
          title={starred ? t("tool.unfavorite") : t("tool.favorite")}
          onClick={() => favoriteTools.toggle(slug)}
        >
          <Star className={cn("size-5", starred && "fill-premium text-premium")} />
        </button>
        <div className="relative mt-0.5">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sunken hover:text-accent"
            aria-label={t("tool.info")}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
          >
            <Info className="size-5" />
          </button>
          {open ? (
            <div
              id={panelId}
              role="dialog"
              aria-label={t("tool.infoTitle", { name })}
              className="absolute top-full left-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-line-strong bg-raised p-4 shadow-pop max-sm:-left-24"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">{t("tool.about")}</p>
                <button
                  type="button"
                  className="rounded-md p-1 text-ink-faint hover:text-ink"
                  aria-label={t("tool.closeInfo")}
                  onClick={() => setOpen(false)}
                >
                  <X className="size-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-ink-muted">{info}</p>
            </div>
          ) : null}
        </div>
      </div>
      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">{description}</p>
    </div>
  );
}

/** Shared “Try sample” chip for Light enrichment. */
export function SampleButton({
  label,
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  const t = useT();
  return (
    <Button type="button" variant="outline" onClick={onClick}>
      {label ?? t("actions.trySample")}
    </Button>
  );
}
