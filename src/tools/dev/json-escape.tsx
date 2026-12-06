"use client";

import { useState } from "react";

import { useT } from "@/i18n/client";
import { CodecTool, TabButtons } from "@/tools/dev/_shared";

function jsonEscapeEncode(text: string): string {
  return JSON.stringify(text).slice(1, -1);
}

function jsonEscapeDecode(text: string): string {
  return JSON.parse(
    `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")}"`,
  ) as string;
}

function escapeSequencesEncode(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\t/g, "\\t")
    .replace(/\f/g, "\\f")
    .replace(/\v/g, "\\v")
    .replace(/\0/g, "\\0")
    .replace(/[\x00-\x1f\x7f-\x9f]/g, (c) => {
      const code = c.charCodeAt(0);
      return code <= 0xff
        ? `\\x${code.toString(16).padStart(2, "0")}`
        : `\\u${code.toString(16).padStart(4, "0")}`;
    });
}

function escapeSequencesDecode(text: string): string {
  return text.replace(
    /\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|u\{[0-9a-fA-F]+\}|[^xu])/g,
    (_, seq: string) => {
      if (seq.startsWith("x")) return String.fromCharCode(parseInt(seq.slice(1), 16));
      if (seq.startsWith("u{")) return String.fromCodePoint(parseInt(seq.slice(2, -1), 16));
      if (seq.startsWith("u")) return String.fromCharCode(parseInt(seq.slice(1), 16));
      const map: Record<string, string> = {
        n: "\n",
        r: "\r",
        t: "\t",
        f: "\f",
        v: "\v",
        0: "\0",
        "\\": "\\",
      };
      return map[seq] ?? seq;
    },
  );
}

type JsonEscapeTab = "json" | "sequences";

export default function JsonEscapeTool() {
  const t = useT("json-escape");
  const [tab, setTab] = useState<JsonEscapeTab>("json");

  return (
    <>
      <TabButtons
        tabs={[
          ["json", t("tabs.json")],
          ["sequences", t("tabs.sequences")],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "json" ? (
        <CodecTool
          ns="json-escape"
          sample={'Line1\nLine2\t"quoted"'}
          encode={jsonEscapeEncode}
          decode={jsonEscapeDecode}
          outputFilename="json-escape.txt"
        />
      ) : (
        <CodecTool
          ns="json-escape"
          sample={"Hello\nWorld\t!"}
          encode={escapeSequencesEncode}
          decode={escapeSequencesDecode}
          outputFilename="escapes.txt"
        />
      )}
    </>
  );
}
