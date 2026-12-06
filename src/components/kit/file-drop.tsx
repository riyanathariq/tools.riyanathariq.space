"use client";

import { FileUp, Loader2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useCatalog } from "@/components/catalog-provider";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { formatBytes, matchesAccept } from "@/lib/files";
import { handoffFile, takeHandoff } from "@/lib/handoff";
import { usePasteShortcut } from "@/lib/platform";
import { cn } from "@/lib/utils";
import type { InputKind } from "@/registry/types";

export interface FileDropProps {
  /** Same syntax as <input accept>: "image/*", "application/pdf,.pdf". */
  accept: string;
  /** Handoff kinds this tool takes over on mount (home drop zone, "Continue in"). */
  kinds: InputKind[];
  /** Readable list for hints and errors, e.g. "JPG, PNG, WebP". */
  typesLabel: string;
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  /** Per-file limit in bytes. */
  maxSize?: number;
  /** File under public/samples/ for the "Try sample" button. */
  sample?: { url: string; name: string };
  /** Slim bar for when the tool already has input. */
  compact?: boolean;
  /** Listen for ⌘V / Ctrl+V file pastes anywhere on the page (off when a page has two drops). */
  paste?: boolean;
  disabled?: boolean;
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

/** Drop, choose, paste or load a sample; validates type and size before handing files over. */
export function FileDrop({
  accept,
  kinds,
  typesLabel,
  onFiles,
  multiple = false,
  maxSize,
  sample,
  compact = false,
  paste = true,
  disabled = false,
}: FileDropProps) {
  const t = useT();
  const catalog = useCatalog();
  const pasteKey = usePasteShortcut();
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);

  // Latest props for listeners registered once.
  const latest = useRef({ accept, onFiles, multiple, maxSize, disabled, kinds, t, catalog });
  useEffect(() => {
    latest.current = { accept, onFiles, multiple, maxSize, disabled, kinds, t, catalog };
  });

  const take = (list: File[] | FileList | null | undefined, source?: string) => {
    const { accept, onFiles, multiple, maxSize, disabled, t } = latest.current;
    if (disabled || !list) return;
    const files = [...list];
    if (files.length === 0) return;
    const accepted: File[] = [];
    const problems: string[] = [];
    for (const file of files) {
      if (!matchesAccept(file, accept)) {
        problems.push(t("kit.fileDrop.wrongType", { name: file.name, types: typesLabel }));
      } else if (maxSize && file.size > maxSize) {
        problems.push(
          t("kit.fileDrop.tooLarge", { name: file.name, size: formatBytes(file.size), max: formatBytes(maxSize) }),
        );
      } else {
        accepted.push(file);
      }
    }
    if (!multiple && accepted.length > 1) {
      problems.push(t("kit.fileDrop.onlyOne", { name: accepted[0].name }));
      accepted.length = 1;
    }
    setError(problems.length ? problems.join(" ") : null);
    setNotice(source ?? null);
    if (accepted.length) onFiles(accepted);
  };
  const takeRef = useRef(take);
  useEffect(() => {
    takeRef.current = take;
  });

  // Pick up a file another tool (or the home drop zone) handed over.
  useEffect(() => {
    const { kinds, t, catalog } = latest.current;
    const item = takeHandoff(kinds);
    const file = item && handoffFile(item);
    if (!item || !file) return;
    const from = catalog.get(item.from)?.name ?? item.from;
    takeRef.current([file], t("kit.fileDrop.fromHandoff", { name: file.name, from }));
  }, []);

  useEffect(() => {
    if (!paste) return;
    const onPaste = (e: ClipboardEvent) => {
      if (isTyping(e.target) || !e.clipboardData?.files.length) return;
      e.preventDefault();
      takeRef.current(e.clipboardData.files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [paste]);

  const loadSample = async () => {
    if (!sample) return;
    setLoadingSample(true);
    setError(null);
    try {
      const res = await fetch(sample.url);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      take([new File([blob], sample.name, { type: blob.type })]);
    } catch {
      setError(t("kit.fileDrop.sampleFailed"));
    } finally {
      setLoadingSample(false);
    }
  };

  const chooseLabel = compact
    ? multiple
      ? t("kit.fileDrop.addMore")
      : t("kit.fileDrop.replace")
    : multiple
      ? t("kit.fileDrop.chooseMany")
      : t("kit.fileDrop.choose");

  const hint = [typesLabel, maxSize ? t("kit.fileDrop.maxSize", { size: formatBytes(maxSize) }) : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          take(e.dataTransfer.files);
        }}
        className={cn(
          "flex rounded-2xl border border-dashed transition-colors",
          compact
            ? "flex-wrap items-center gap-2 px-3 py-2"
            : "flex-col items-center justify-center gap-3 px-4 py-8 text-center sm:py-10",
          dragOver ? "border-success bg-success-soft" : "border-line-strong bg-sunken",
          disabled && "opacity-60",
        )}
      >
        {compact ? null : <FileUp className="size-8 text-ink-faint" aria-hidden="true" />}
        <p className={cn("text-sm text-ink-muted", compact && "min-w-0 flex-1")}>
          {t(multiple ? "kit.fileDrop.dropMany" : "kit.fileDrop.drop", { paste: pasteKey })}
          {compact ? null : (
            <span id={hintId} className="mt-1 block text-xs text-ink-faint">
              {hint}
            </span>
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant={compact ? "outline" : "primary"}
            disabled={disabled}
            aria-describedby={compact ? undefined : hintId}
            onClick={() => inputRef.current?.click()}
          >
            {chooseLabel}
          </Button>
          {sample && !compact ? (
            <Button type="button" variant="outline" disabled={disabled || loadingSample} onClick={() => void loadSample()}>
              {loadingSample ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {loadingSample ? t("kit.fileDrop.sampleLoading") : t("kit.fileDrop.sample")}
            </Button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <div aria-live="polite" className="empty:hidden">
        {error ? (
          <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">{error}</p>
        ) : notice ? (
          <p className="text-xs text-ink-muted">{notice}</p>
        ) : null}
      </div>
    </div>
  );
}
