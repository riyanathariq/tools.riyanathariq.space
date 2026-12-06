"use client";

import hljs from "highlight.js/lib/common";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import { useMemo, useState } from "react";

import { ClearButton, CopyButton, DownloadButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { textareaClass } from "@/tools/text/_shared";
import { MARKDOWN_SAMPLE } from "@/tools/text/markdown-sample";

const mdMarked = new Marked(
  markedHighlight({
    langPrefix: "hljs language-",
    emptyLangClass: "hljs",
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      }
      return hljs.highlightAuto(code).value;
    },
  }),
  {
    gfm: true,
    breaks: false,
  },
);

function stripScriptTags(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "");
}

export default function MarkdownPreviewTool() {
  const t = useT("markdown-preview");
  const [input, setInput] = useState(MARKDOWN_SAMPLE);

  const html = useMemo(() => {
    if (!input.trim()) return "";
    try {
      const raw = mdMarked.parse(input, { async: false }) as string;
      return stripScriptTags(raw);
    } catch {
      return "";
    }
  }, [input]);

  return (
    <div className="flex min-h-[32rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <SampleButton onClick={() => setInput(MARKDOWN_SAMPLE)} />
        <CopyButton value={input} />
        <DownloadButton value={input} filename="document.md" />
      </div>
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Panel title="Markdown" actions={<ClearButton onClick={() => setInput("")} />}>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("placeholder")}
            aria-label="Markdown"
            spellCheck={false}
            className={`${textareaClass} min-h-[22rem] lg:min-h-[32rem]`}
          />
        </Panel>
        <Panel title={t("preview")}>
          <div className="min-h-[22rem] overflow-auto rounded-xl border border-line bg-sunken p-4 sm:p-5 lg:min-h-[32rem]">
            {html ? (
              <div className="md-preview" dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="text-sm text-ink-faint">{t("empty")}</p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
