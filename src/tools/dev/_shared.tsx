"use client";

import { ArrowLeftRight } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import type { InputKind } from "@/registry/types";

type Mode = "encode" | "decode";

const NO_KINDS: InputKind[] = [];

/**
 * Encode/decode text pair shared by base64, url-encoding, html-entities and json-escape.
 * Reads its labels from `codec.*` in the namespace `ns` (the tool's slug).
 */
export function CodecTool({
  ns,
  sample,
  encode,
  decode,
  outputFilename = "output.txt",
  handoffKinds = NO_KINDS,
}: {
  ns: string;
  sample?: string;
  encode: (input: string) => string;
  decode: (input: string) => string;
  outputFilename?: string;
  /** Text handed over from the home drop zone lands in the input, in decode mode. */
  handoffKinds?: InputKind[];
}) {
  const t = useT(ns);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("encode");

  useHandoffText(handoffKinds, (text) => {
    setInput(text);
    setMode("decode");
  });

  const { output, error: codecError } = useMemo(() => {
    if (!input) return { output: "", error: null as string | null };
    try {
      const result = mode === "encode" ? encode(input) : decode(input);
      return { output: result, error: null };
    } catch (e) {
      return {
        output: "",
        error: e instanceof Error ? e.message : t("codec.failed"),
      };
    }
  }, [input, mode, encode, decode, t]);

  const swap = useCallback(() => {
    if (!output && !input) return;
    setInput(output);
    setMode((m) => (m === "encode" ? "decode" : "encode"));
  }, [input, output]);

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      outputFilename={outputFilename}
      error={codecError}
      options={
        <div className="flex flex-wrap items-center gap-2">
          {(["encode", "decode"] as const).map((m) => (
            <Button
              key={m}
              type="button"
              variant={mode === m ? "primary" : "outline"}
              onClick={() => setMode(m)}
            >
              {t(`codec.${m}`)}
            </Button>
          ))}
          {sample ? <SampleButton onClick={() => setInput(sample)} /> : null}
          <Button
            type="button"
            variant="outline"
            onClick={swap}
            disabled={!output && !input}
            aria-label={t("codec.swapLabel")}
          >
            <ArrowLeftRight className="size-4" />
            {t("codec.swap")}
          </Button>
        </div>
      }
    />
  );
}

/** Tab row used by the multi-tab dev tools. */
export function TabButtons<K extends string>({
  tabs,
  value,
  onChange,
  className = "mb-3 flex flex-wrap gap-2",
}: {
  tabs: readonly (readonly [K, string])[];
  value: K;
  onChange: (key: K) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      {tabs.map(([key, label]) => (
        <Button
          key={key}
          type="button"
          variant={value === key ? "primary" : "outline"}
          onClick={() => onChange(key)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
