"use client";

import { useMemo, useState } from "react";
import { parse as parseToml, TomlError } from "smol-toml";

import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

function parseEnv(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const raw of text.split("\n")) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    let line = trimmed;
    if (line.startsWith("export ")) line = line.slice(7).trim();
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    if (!key) continue;
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

const ENV_SAMPLE = `# App config
APP_NAME=MyApp
PORT=8080
DEBUG=true
DATABASE_URL="postgres://localhost/db"
`;

const TOML_SAMPLE = `[server]
host = "127.0.0.1"
port = 8080

[database]
name = "app"
`;

export default function EnvTomlTool() {
  const t = useT("env-toml");
  const [tab, setTab] = useState<"env" | "toml">("env");
  const [input, setInput] = useState(ENV_SAMPLE);

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      if (tab === "env") {
        return { output: JSON.stringify(parseEnv(input), null, 2), error: null };
      }
      return { output: JSON.stringify(parseToml(input), null, 2), error: null };
    } catch (e) {
      const msg =
        e instanceof TomlError
          ? `${e.message}${e.line != null ? ` ${t("errors.line", { n: e.line })}` : ""}`
          : e instanceof Error
            ? e.message
            : t("errors.parseFailed");
      return { output: "", error: msg };
    }
  }, [input, tab, t]);

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      inputLabel={tab === "env" ? ".env" : "TOML"}
      outputLabel="JSON"
      outputFilename="output.json"
      error={error}
      options={
        <>
          <Button
            type="button"
            variant={tab === "env" ? "primary" : "outline"}
            onClick={() => {
              setTab("env");
              setInput(ENV_SAMPLE);
            }}
          >
            .env → JSON
          </Button>
          <Button
            type="button"
            variant={tab === "toml" ? "primary" : "outline"}
            onClick={() => {
              setTab("toml");
              setInput(TOML_SAMPLE);
            }}
          >
            TOML → JSON
          </Button>
          <SampleButton onClick={() => setInput(tab === "env" ? ENV_SAMPLE : TOML_SAMPLE)} />
        </>
      }
    />
  );
}
