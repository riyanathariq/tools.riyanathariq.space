"use client";

import { useMemo, useState } from "react";

import { CopyButton, DownloadButton, Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { textareaClass } from "@/tools/text/_shared";

const LOREM =
  "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua Ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur Excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum";
const LOREM_WORDS = LOREM.split(/\s+/);

function randomInt(min: number, max: number) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function generateParagraph(minWords: number, maxWords: number): string {
  const count = randomInt(minWords, maxWords);
  const words = Array.from(
    { length: count },
    () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]!,
  );
  words[0] = words[0]!.charAt(0).toUpperCase() + words[0]!.slice(1);
  return `${words.join(" ")}.`;
}

function generateLorem(paragraphs: number, minWords: number, maxWords: number): string {
  return Array.from({ length: paragraphs }, () => generateParagraph(minWords, maxWords)).join("\n\n");
}

export default function LoremIpsumTool() {
  const t = useT("lorem-ipsum");
  const tc = useT();
  const [paragraphs, setParagraphs] = useState(3);
  const [minWords, setMinWords] = useState(20);
  const [maxWords, setMaxWords] = useState(60);
  const [seed, setSeed] = useState(0);

  const output = useMemo(
    () => generateLorem(paragraphs, minWords, maxWords),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed triggers regeneration
    [paragraphs, minWords, maxWords, seed],
  );

  return (
    <div className="flex min-h-[20rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-raised p-3">
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("paragraphs")}
          <Input
            type="number"
            min={1}
            max={20}
            value={paragraphs}
            onChange={(e) => setParagraphs(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
            className="w-20"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("minWords")}
          <Input
            type="number"
            min={1}
            max={200}
            value={minWords}
            onChange={(e) => setMinWords(Math.max(1, Number(e.target.value) || 1))}
            className="w-20"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("maxWords")}
          <Input
            type="number"
            min={1}
            max={200}
            value={maxWords}
            onChange={(e) => setMaxWords(Math.max(1, Number(e.target.value) || 1))}
            className="w-20"
          />
        </label>
        <Button type="button" variant="outline" onClick={() => setSeed((s) => s + 1)}>
          {t("regenerate")}
        </Button>
      </div>
      <Panel
        title={tc("actions.output")}
        actions={
          <>
            <CopyButton value={output} />
            <DownloadButton value={output} filename="lorem-ipsum.txt" />
          </>
        }
      >
        <Textarea value={output} readOnly aria-label={tc("actions.output")} className={textareaClass} />
      </Panel>
    </div>
  );
}
