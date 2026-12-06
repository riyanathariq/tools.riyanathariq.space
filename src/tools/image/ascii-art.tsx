"use client";

import { useMemo, useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { ClearButton, CopyButton, DownloadButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { FIGLET_FONTS, renderFiglet, type FigletFontName } from "@/lib/figlet-fonts";

export default function AsciiArtTool() {
  const t = useT("ascii-art");
  const [input, setInput] = useState("HELLO");
  const [font, setFont] = useState<FigletFontName>("Standard");
  const output = useMemo(() => renderFiglet(input, font), [input, font]);
  const preview = useMemo(() => renderFiglet("Aa", font), [font]);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("font")}
          <select
            value={font}
            onChange={(e) => setFont(e.target.value as FigletFontName)}
            className="h-11 rounded-xl border border-line bg-sunken px-3 text-sm text-ink"
          >
            {FIGLET_FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <ClearButton onClick={() => setInput("")} />
      </div>
      <Panel title={t("fontPreview")}>
        <pre className="overflow-x-auto whitespace-pre font-mono text-[10px] leading-tight text-ink-muted sm:text-xs">
          {preview}
        </pre>
      </Panel>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Panel title={t("text")}>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("placeholder")}
            aria-label={t("text")}
            className="min-h-[12rem]"
          />
        </Panel>
        <Panel
          title={t("output")}
          actions={
            <>
              <CopyButton value={output} />
              <DownloadButton value={output} filename="ascii-art.txt" />
            </>
          }
        >
          <pre className="min-h-[12rem] overflow-auto whitespace-pre font-mono text-[10px] leading-tight text-success sm:text-xs">
            {output}
          </pre>
        </Panel>
      </div>
    </>
  );
}
