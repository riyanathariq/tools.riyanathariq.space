"use client";

import { useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { ClearButton, Panel, SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { textareaClass } from "@/tools/text/_shared";

const SORT_SAMPLE = "banana\napple\nCherry\n42\n7\napple";

type TextToolkitTab = "stats" | "filter" | "sort" | "format";

const TABS: readonly TextToolkitTab[] = ["stats", "filter", "sort", "format"];

export default function TextToolkitTool() {
  const t = useT("text-toolkit");
  const tc = useT();
  const [tab, setTab] = useState<TextToolkitTab>("stats");
  const [input, setInput] = useState("");
  const [pattern, setPattern] = useState("");
  const [filterMode, setFilterMode] = useState<"include" | "exclude">("include");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [numeric, setNumeric] = useState(false);
  const [unique, setUnique] = useState(false);
  const [ops, setOps] = useState({ trim: true, collapse: false, dedupe: false });

  useHandoffText(["text", "csv"], (text) => setInput(text));

  const stats = useMemo(() => {
    const bytes = new TextEncoder().encode(input).length;
    const lines = input ? input.split("\n").length : 0;
    const words = input.trim() ? input.trim().split(/\s+/).length : 0;
    return { chars: input.length, words, lines, bytes };
  }, [input]);

  const filterOutput = useMemo(() => {
    if (!input) return "";
    const lines = input.split("\n");
    if (!pattern) return input;
    const match = (line: string) =>
      ignoreCase ? line.toLowerCase().includes(pattern.toLowerCase()) : line.includes(pattern);
    return lines
      .filter((line) => (filterMode === "include" ? match(line) : !match(line)))
      .join("\n");
  }, [input, pattern, filterMode, ignoreCase]);

  const sortOutput = useMemo(() => {
    let lines = input.split("\n").filter((l, i, arr) => l || i < arr.length - 1);
    if (unique) lines = [...new Set(lines)];
    lines.sort((a, b) => {
      const cmp = numeric ? Number(a) - Number(b) : a.localeCompare(b, undefined, { numeric: true });
      return order === "asc" ? cmp : -cmp;
    });
    return lines.join("\n");
  }, [input, order, numeric, unique]);

  const formatOutput = useMemo(() => {
    let lines = input.split("\n");
    if (ops.trim) lines = lines.map((l) => l.trim());
    if (ops.collapse) lines = lines.map((l) => l.replace(/\s+/g, " "));
    if (ops.dedupe) lines = [...new Set(lines)];
    return lines.join("\n");
  }, [input, ops]);

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        {TABS.map((key) => (
          <Button
            key={key}
            type="button"
            variant={tab === key ? "primary" : "outline"}
            onClick={() => setTab(key)}
          >
            {t(`tabs.${key}`)}
          </Button>
        ))}
      </div>

      {tab === "stats" ? (
        <div className="grid min-h-[24rem] gap-3 lg:grid-cols-2">
          <Panel title={tc("actions.input")} actions={<ClearButton onClick={() => setInput("")} />}>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("inputPlaceholder")}
              aria-label={tc("actions.input")}
              className={textareaClass}
            />
          </Panel>
          <Panel title={t("statistics")}>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {Object.entries(stats).map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-raised p-4">
                  <dt className="text-ink-faint">{t(`stats.${k}`)}</dt>
                  <dd className="mt-1 text-2xl font-semibold text-success">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      ) : tab === "filter" ? (
        <TextIO
          input={input}
          output={filterOutput}
          onInputChange={setInput}
          onClear={() => setInput("")}
          options={
            <>
              <Input
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder={t("filter.patternPlaceholder")}
                aria-label={t("filter.patternPlaceholder")}
                className="max-w-xs"
              />
              <Button
                type="button"
                variant={filterMode === "include" ? "primary" : "outline"}
                onClick={() => setFilterMode("include")}
              >
                {t("filter.include")}
              </Button>
              <Button
                type="button"
                variant={filterMode === "exclude" ? "primary" : "outline"}
                onClick={() => setFilterMode("exclude")}
              >
                {t("filter.exclude")}
              </Button>
              <label className="flex items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={ignoreCase}
                  onChange={(e) => setIgnoreCase(e.target.checked)}
                  className="accent-accent"
                />{" "}
                {t("filter.caseInsensitive")}
              </label>
              <SampleButton
                onClick={() => {
                  setInput("Alpha\nbeta\nGamma\nDELTA\n");
                  setPattern("a");
                  setIgnoreCase(true);
                }}
              />
            </>
          }
        />
      ) : tab === "sort" ? (
        <TextIO
          input={input}
          output={sortOutput}
          onInputChange={setInput}
          onClear={() => setInput("")}
          inputLabel={t("sort.lines")}
          outputLabel={t("sort.sortedLines")}
          options={
            <>
              <Button
                type="button"
                variant={order === "asc" ? "primary" : "outline"}
                onClick={() => setOrder("asc")}
              >
                {t("sort.asc")}
              </Button>
              <Button
                type="button"
                variant={order === "desc" ? "primary" : "outline"}
                onClick={() => setOrder("desc")}
              >
                {t("sort.desc")}
              </Button>
              <label className="flex items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={numeric}
                  onChange={(e) => setNumeric(e.target.checked)}
                  className="accent-accent"
                />{" "}
                {t("sort.numeric")}
              </label>
              <label className="flex items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={unique}
                  onChange={(e) => setUnique(e.target.checked)}
                  className="accent-accent"
                />{" "}
                {t("sort.unique")}
              </label>
              <SampleButton label={t("sort.sample")} onClick={() => setInput(SORT_SAMPLE)} />
            </>
          }
        />
      ) : (
        <TextIO
          input={input}
          output={formatOutput}
          onInputChange={setInput}
          onClear={() => setInput("")}
          options={
            <>
              {(["trim", "collapse", "dedupe"] as const).map((k) => (
                <label key={k} className="flex items-center gap-2 text-sm text-ink-muted">
                  <input
                    type="checkbox"
                    checked={ops[k]}
                    onChange={(e) => setOps({ ...ops, [k]: e.target.checked })}
                    className="accent-accent"
                  />{" "}
                  {t(`format.${k}`)}
                </label>
              ))}
              <SampleButton
                onClick={() => setInput("  hello   world  \n  hello   world  \nfoo")}
              />
            </>
          }
        />
      )}
    </>
  );
}
