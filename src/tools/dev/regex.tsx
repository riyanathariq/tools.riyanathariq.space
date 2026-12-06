"use client";

import { useMemo, useState } from "react";

import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

export default function RegexTool() {
  const t = useT("regex");
  const [pattern, setPattern] = useState("\\b\\w+@\\w+\\.\\w+\\b");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("Contact ada@example.com or bob@test.org");
  const [mode, setMode] = useState<"match" | "replace">("match");
  const [replacement, setReplacement] = useState("[redacted]");
  const { output, error } = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      if (mode === "replace") {
        return { output: text.replace(re, replacement), error: null as string | null };
      }
      const matches = [...text.matchAll(re)];
      if (!matches.length) {
        return { output: t("output.noMatches"), error: null };
      }
      return {
        output: matches
            .map((m, i) => {
              const groups = m
                .slice(1)
                .map((g, gi) => `  ${t("output.group", { n: gi + 1, value: g ?? "" })}`)
                .join("\n");
              const head = t("output.match", { n: i + 1, text: m[0], index: m.index ?? 0 });
              return `${head}${groups ? `\n${groups}` : ""}`;
            })
            .join("\n\n"),
        error: null,
      };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : t("errors.invalid") };
    }
  }, [pattern, flags, text, mode, replacement, t]);

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        <Input
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder={t("pattern")}
          aria-label={t("pattern")}
          className="max-w-md flex-1 font-mono"
        />
        <Input
          value={flags}
          onChange={(e) => setFlags(e.target.value)}
          placeholder={t("flags")}
          aria-label={t("flags")}
          className="w-24 font-mono"
        />
        <Button type="button" variant={mode === "match" ? "primary" : "outline"} onClick={() => setMode("match")}>
          {t("modes.match")}
        </Button>
        <Button type="button" variant={mode === "replace" ? "primary" : "outline"} onClick={() => setMode("replace")}>
          {t("modes.replace")}
        </Button>
        {mode === "replace" ? (
          <Input
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            placeholder={t("replacement")}
            aria-label={t("replacement")}
            className="max-w-xs font-mono"
          />
        ) : null}
        <SampleButton
          onClick={() => {
            setPattern("\\b\\w+@\\w+\\.\\w+\\b");
            setFlags("g");
            setText("Contact ada@example.com or bob@test.org");
          }}
        />
      </div>
      <TextIO
        input={text}
        output={output}
        onInputChange={setText}
        onClear={() => setText("")}
        inputLabel={t("text")}
        outputFilename="matches.txt"
        error={error}
      />
    </>
  );
}
