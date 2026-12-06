"use client";

import { ArrowRight, ClipboardPaste, FileSearch, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useCatalog } from "@/components/catalog-provider";
import { useNavigate, useToolHref } from "@/components/nav-link";
import { ToolGlyph } from "@/components/tool-glyph";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { detectFile, detectText, type Detection } from "@/lib/detect";
import { setHandoff } from "@/lib/handoff";
import { cn } from "@/lib/utils";
import { toolsAccepting, type ToolMeta } from "@/registry";

const MAX_SUGGESTIONS = 8;

type Input = { file: File } | { text: string };

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

/**
 * Home drop zone: takes a file or pasted text, recognises it (src/lib/detect.ts) and offers the
 * tools whose registry `accepts` matches. Picking one hands the input over in memory.
 */
export function UniversalDrop() {
  const t = useT();
  const catalog = useCatalog();
  const href = useToolHref();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const textId = useId();
  const [dragOver, setDragOver] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ input: Input; detection: Detection; tools: ToolMeta[] } | null>(null);

  const analyse = async (input: Input) => {
    const detection = "file" in input ? await detectFile(input.file) : detectText(input.text);
    const tools = toolsAccepting(detection.kinds).slice(0, MAX_SUGGESTIONS);
    setResult({ input, detection, tools });
    setPasting(false);
  };
  const analyseRef = useRef(analyse);
  useEffect(() => {
    analyseRef.current = analyse;
  });

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (isTyping(e.target) || !e.clipboardData) return;
      const file = e.clipboardData.files[0];
      const pasted = e.clipboardData.getData("text/plain");
      if (!file && !pasted.trim()) return;
      e.preventDefault();
      void analyseRef.current(file ? { file } : { text: pasted });
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  const open = (tool: ToolMeta) => {
    if (!result) return;
    const kind = result.detection.kinds.find((k) => tool.accepts?.includes(k));
    if (!kind) return;
    const { input } = result;
    setHandoff(
      "file" in input
        ? { kind, name: input.file.name, from: "home", blob: input.file }
        : { kind, name: "text", from: "home", text: input.text.trim() },
    );
    navigate(href(tool.slug));
  };

  const reset = () => {
    setResult(null);
    setText("");
  };

  const primary = result?.detection.kinds[0];
  const kindLabel = primary ? t(`drop.kinds.${primary}`) : "";

  return (
    <section
      aria-labelledby={`${textId}-title`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        const dropped = e.dataTransfer.getData("text/plain");
        if (file) void analyse({ file });
        else if (dropped.trim()) void analyse({ text: dropped });
      }}
      className={cn(
        "rounded-3xl border border-dashed p-5 transition-colors sm:p-6",
        dragOver ? "border-success bg-success-soft" : "border-line-strong bg-raised",
      )}
    >
      {result ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id={`${textId}-title`} className="text-lg font-semibold text-ink">
                {primary ? t("drop.detected", { kind: kindLabel }) : t("drop.nothing")}
              </h2>
              <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">
                {"file" in result.input ? result.input.file.name : result.input.text.trim().slice(0, 80)}
                {result.detection.format ? ` · ${result.detection.format}` : ""}
              </p>
            </div>
            <Button type="button" variant="ghost" onClick={reset}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {t("drop.reset")}
            </Button>
          </div>
          {primary && result.tools.length === 0 ? (
            <p className="text-sm text-ink-muted">{t("drop.noTools", { kind: kindLabel })}</p>
          ) : null}
          {result.tools.length ? (
            <div>
              <p className="mb-2 font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
                {t("drop.openWith")}
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {result.tools.map((tool) => (
                  <li key={tool.slug}>
                    <button
                      type="button"
                      onClick={() => open(tool)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5 text-left transition-colors hover:border-accent hover:bg-accent-soft"
                    >
                      <ToolGlyph slug={tool.slug} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {catalog.get(tool.slug)?.name ?? tool.slug}
                        </span>
                        <span className="block truncate text-xs text-ink-muted">{catalog.get(tool.slug)?.description}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-ink-faint" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
              <FileSearch className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id={`${textId}-title`} className="text-lg font-semibold text-ink">
                {t("drop.title")}
              </h2>
              <p className="mt-0.5 text-sm text-ink-muted">{t("drop.body")}</p>
            </div>
          </div>
          {pasting ? (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) void analyse({ text });
              }}
            >
              <label htmlFor={textId} className="sr-only">
                {t("drop.paste")}
              </label>
              <Textarea
                id={textId}
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t("drop.pastePlaceholder")}
                className="min-h-28"
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={!text.trim()}>
                  {t("drop.detect")}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setPasting(false)}>
                  {t("actions.cancel")}
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => inputRef.current?.click()}>
                {t("drop.pick")}
              </Button>
              <Button type="button" variant="outline" onClick={() => setPasting(true)}>
                <ClipboardPaste className="size-4" aria-hidden="true" />
                {t("drop.paste")}
              </Button>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void analyse({ file });
              e.target.value = "";
            }}
          />
        </div>
      )}
    </section>
  );
}
