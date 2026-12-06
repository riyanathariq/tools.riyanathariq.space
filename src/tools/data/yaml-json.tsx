"use client";

import { dump, load } from "js-yaml";
import { useMemo, useState } from "react";

import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const YAML_JSON_SAMPLE = `name: Ada
version: 1
tags:
  - go
  - rust
`;

const JSON_YAML_SAMPLE = `{
  "name": "Ada",
  "version": 1,
  "tags": ["go", "rust"]
}`;

export default function YamlJsonTool() {
  const t = useT("yaml-json");
  const [tab, setTab] = useState<"yaml-to-json" | "json-to-yaml">("yaml-to-json");
  const [input, setInput] = useState(YAML_JSON_SAMPLE);

  const { output, error } = useMemo((): { output: string; error: string | null } => {
    if (!input.trim()) return { output: "", error: null };
    try {
      if (tab === "yaml-to-json") {
        return { output: JSON.stringify(load(input), null, 2), error: null };
      }
      return { output: dump(JSON.parse(input), { indent: 2, lineWidth: 120 }), error: null };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : t("failed") };
    }
  }, [input, tab, t]);

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      inputLabel={tab === "yaml-to-json" ? "YAML" : "JSON"}
      outputLabel={tab === "yaml-to-json" ? "JSON" : "YAML"}
      outputFilename={tab === "yaml-to-json" ? "output.json" : "output.yaml"}
      error={error}
      options={
        <>
          <Button
            type="button"
            variant={tab === "yaml-to-json" ? "primary" : "outline"}
            onClick={() => {
              setTab("yaml-to-json");
              setInput(YAML_JSON_SAMPLE);
            }}
          >
            YAML → JSON
          </Button>
          <Button
            type="button"
            variant={tab === "json-to-yaml" ? "primary" : "outline"}
            onClick={() => {
              setTab("json-to-yaml");
              setInput(JSON_YAML_SAMPLE);
            }}
          >
            JSON → YAML
          </Button>
          <SampleButton
            onClick={() => setInput(tab === "yaml-to-json" ? YAML_JSON_SAMPLE : JSON_YAML_SAMPLE)}
          />
        </>
      }
    />
  );
}
