"use client";

import { useMemo, useState } from "react";

import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

function toCamel(s: string) {
  return s.replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toLowerCase());
}
function toPascal(s: string) {
  const c = toCamel(s);
  return c.charAt(0).toUpperCase() + c.slice(1);
}
function toSnake(s: string) {
  return s.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[-\s]+/g, "_").toLowerCase();
}
function toKebab(s: string) {
  return toSnake(s).replace(/_/g, "-");
}
function toTitle(s: string) {
  return s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

export default function TextCaseTool() {
  const t = useT("text-case");
  const [input, setInput] = useState("hello_world-name");
  const [mode, setMode] = useState<"camel" | "pascal" | "snake" | "kebab" | "upper" | "lower" | "title">("camel");
  const output = useMemo(() => {
    if (!input) return "";
    switch (mode) {
      case "camel": return toCamel(input);
      case "pascal": return toPascal(input);
      case "snake": return toSnake(input);
      case "kebab": return toKebab(input);
      case "upper": return input.toUpperCase();
      case "lower": return input.toLowerCase();
      case "title": return toTitle(input);
    }
  }, [input, mode]);

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      options={
        <div className="flex flex-wrap gap-2">
          {(["camel", "pascal", "snake", "kebab", "upper", "lower", "title"] as const).map((m) => (
            <Button key={m} type="button" variant={mode === m ? "primary" : "outline"} onClick={() => setMode(m)}>
              {t(`modes.${m}`)}
            </Button>
          ))}
          <SampleButton onClick={() => setInput("hello_world-name")} />
        </div>
      }
    />
  );
}
