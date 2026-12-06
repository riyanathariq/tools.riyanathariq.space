"use client";

import { useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

/** Thrown by walkJsonPath so the component can show a translated message. */
class JsonPathError extends Error {
  constructor(
    readonly key: "expectedArray" | "expectedObject",
    readonly seg: string,
  ) {
    super(`${key} ${seg}`);
  }
}

function walkJsonPath(data: unknown, path: string): unknown {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "$") return data;
  let current: unknown = data;
  const segments = trimmed.replace(/^\$\.?/, "").match(/[^.[\]]+|\[\d+\]/g) ?? [];
  for (const seg of segments) {
    if (current == null) return undefined;
    if (seg.startsWith("[") && seg.endsWith("]")) {
      const idx = Number(seg.slice(1, -1));
      if (!Array.isArray(current)) throw new JsonPathError("expectedArray", seg);
      current = current[idx];
    } else {
      if (typeof current !== "object" || Array.isArray(current)) {
        throw new JsonPathError("expectedObject", seg);
      }
      current = (current as Record<string, unknown>)[seg];
    }
  }
  return current;
}

export default function JsonPathTool() {
  const t = useT("json-path");
  const [json, setJson] = useState('{"user":{"name":"Ada","tags":["go","rust"]}}');
  const [path, setPath] = useState("$.user.tags[0]");

  useHandoffText(["json"], (text) => setJson(text));

  const { output, error } = useMemo((): { output: string; error: string | null } => {
    if (!json.trim()) return { output: "", error: null };
    try {
      const data = JSON.parse(json);
      const result = walkJsonPath(data, path);
      return { output: JSON.stringify(result, null, 2), error: null };
    } catch (e) {
      if (e instanceof JsonPathError) return { output: "", error: t(e.key, { seg: e.seg }) };
      return { output: "", error: e instanceof Error ? e.message : t("queryFailed") };
    }
  }, [json, path, t]);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <label className="text-sm text-ink-muted">{t("path")}</label>
        <Input value={path} onChange={(e) => setPath(e.target.value)} placeholder="$.a.b[0]" className="max-w-md flex-1 font-mono" />
        <SampleButton
          onClick={() => {
            setJson('{"user":{"name":"Ada","tags":["go","rust"]}}');
            setPath("$.user.tags[0]");
          }}
        />
      </div>
      <TextIO input={json} output={output} onInputChange={setJson} onClear={() => setJson("")} inputLabel="JSON" outputFilename="result.json" error={error} />
    </>
  );
}
