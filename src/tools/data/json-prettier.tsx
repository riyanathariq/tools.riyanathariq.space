"use client";

import { useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

function sortObjectKeys(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(sortObjectKeys);
  if (obj && typeof obj === "object") {
    return Object.keys(obj as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, k) => {
        acc[k] = sortObjectKeys((obj as Record<string, unknown>)[k]);
        return acc;
      }, {});
  }
  return obj;
}

export default function JsonPrettierTool() {
  const t = useT("json-prettier");
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"pretty" | "minify" | "sort">("pretty");

  useHandoffText(["json"], (text) => setInput(text));

  const { output, error } = useMemo((): { output: string; error: string | null } => {
    if (!input.trim()) return { output: "", error: null };
    try {
      let parsed = JSON.parse(input);
      if (mode === "sort") parsed = sortObjectKeys(parsed);
      return { output: mode === "minify" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2), error: null };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : t("invalid") };
    }
  }, [input, mode, t]);

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      outputFilename="output.json"
      error={error}
      options={
        <div className="flex flex-wrap items-center gap-2">
          {(["pretty", "minify", "sort"] as const).map((m) => (
            <Button key={m} type="button" variant={mode === m ? "primary" : "outline"} onClick={() => setMode(m)}>
              {t(`modes.${m}`)}
            </Button>
          ))}
          <SampleButton onClick={() => setInput('{"b":2,"a":1,"c":[3,1,2]}')} />
        </div>
      }
    />
  );
}
