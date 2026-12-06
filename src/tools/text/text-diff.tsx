"use client";

import { diffWords, diffWordsWithSpace, type ChangeObject } from "diff";
import { useMemo, useState } from "react";

import { ClearButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { textareaClass } from "@/tools/text/_shared";

const TEXT_DIFF_SAMPLE = {
  left: "The quick brown fox jumps over the lazy dog.\nPack my box with five dozen liquor jugs.",
  right: "The quick brown cat jumps over the lazy dogs.\nPack my box with five dozen liquor jars.",
};

function DiffSidePanel({ parts, side }: { parts: ChangeObject<string>[]; side: "left" | "right" }) {
  return (
    <pre className="max-h-[20rem] overflow-auto whitespace-pre-wrap font-mono text-sm leading-relaxed text-ink">
      {parts.map((part, i) => {
        if (side === "left" && part.added) return null;
        if (side === "right" && part.removed) return null;
        const highlight = part.removed
          ? "rounded bg-danger-soft text-danger-ink"
          : part.added
            ? "rounded bg-success-soft text-success"
            : "";
        return (
          <span key={i} className={highlight}>
            {part.value}
          </span>
        );
      })}
    </pre>
  );
}

export default function TextDiffTool() {
  const t = useT("text-diff");
  const [left, setLeft] = useState(TEXT_DIFF_SAMPLE.left);
  const [right, setRight] = useState(TEXT_DIFF_SAMPLE.right);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(true);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const diffParts = useMemo(() => {
    const diffFn = ignoreWhitespace ? diffWords : diffWordsWithSpace;
    return diffFn(left, right, { ignoreCase });
  }, [left, right, ignoreWhitespace, ignoreCase]);

  return (
    <div className="flex min-h-[32rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={ignoreWhitespace}
            onChange={(e) => setIgnoreWhitespace(e.target.checked)}
            className="accent-accent"
          />
          {t("ignoreWhitespace")}
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={ignoreCase}
            onChange={(e) => setIgnoreCase(e.target.checked)}
            className="accent-accent"
          />
          {t("ignoreCase")}
        </label>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setLeft(right);
            setRight(left);
          }}
        >
          {t("swap")}
        </Button>
        <ClearButton
          onClick={() => {
            setLeft("");
            setRight("");
          }}
        />
        <SampleButton
          label={t("sample")}
          onClick={() => {
            setLeft(TEXT_DIFF_SAMPLE.left);
            setRight(TEXT_DIFF_SAMPLE.right);
          }}
        />
      </div>
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Panel title={t("left")}>
          <Textarea
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className={textareaClass}
            placeholder={t("leftPlaceholder")}
            aria-label={t("left")}
          />
        </Panel>
        <Panel title={t("right")}>
          <Textarea
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className={textareaClass}
            placeholder={t("rightPlaceholder")}
            aria-label={t("right")}
          />
        </Panel>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title={t("diffLeft")}>
          <DiffSidePanel parts={diffParts} side="left" />
        </Panel>
        <Panel title={t("diffRight")}>
          <DiffSidePanel parts={diffParts} side="right" />
        </Panel>
      </div>
    </div>
  );
}
