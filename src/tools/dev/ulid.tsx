"use client";

import { useCallback, useMemo, useState } from "react";
import { decodeTime, ulid as createUlid, isValid as isValidUlid } from "ulid";

import { ClearButton, CopyButton, DownloadButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";

type UlidTab = "generate" | "validate";

export default function UlidTool() {
  const t = useT("ulid");
  const [tab, setTab] = useState<UlidTab>("generate");
  const [count, setCount] = useState(5);
  // Tools load on the client only, so the initial sample can be random.
  const [ids, setIds] = useState<string[]>(() => Array.from({ length: 5 }, () => createUlid()));
  const [validateInput, setValidateInput] = useState("");
  const [upper, setUpper] = useState(true);

  const generate = useCallback(() => {
    const n = Math.min(100, Math.max(1, count));
    const next = Array.from({ length: n }, () => {
      const id = createUlid();
      return upper ? id : id.toLowerCase();
    });
    setIds(next);
  }, [count, upper]);

  const validations = useMemo(() => {
    const lines = validateInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return lines.map((line) => {
      const normalized = line.toUpperCase();
      if (!isValidUlid(normalized)) {
        return { line, ok: false as const, detail: t("validate.invalid") };
      }
      try {
        const ms = decodeTime(normalized);
        return {
          line: normalized,
          ok: true as const,
          detail: t("validate.detail", {
            iso: new Date(ms).toISOString(),
            ms,
            randomness: normalized.slice(10),
          }),
        };
      } catch {
        return { line, ok: false as const, detail: t("validate.decodeFailed") };
      }
    });
  }, [validateInput, t]);

  const joined = ids.join("\n");

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        {(["generate", "validate"] as const).map((key) => (
          <Button key={key} type="button" variant={tab === key ? "primary" : "outline"} onClick={() => setTab(key)}>
            {t(`tabs.${key}`)}
          </Button>
        ))}
      </div>

      {tab === "generate" ? (
        <div className="flex min-h-[20rem] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              {t("count")}
              <Input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
                className="w-20"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              <input
                type="checkbox"
                checked={upper}
                onChange={(e) => setUpper(e.target.checked)}
                className="accent-accent"
              />
              {t("uppercase")}
            </label>
            <Button type="button" onClick={generate}>
              {t("generate")}
            </Button>
          </div>
          <Panel
            title="ULIDs"
            actions={
              <>
                <CopyButton value={joined} />
                <DownloadButton value={joined} filename="ulids.txt" />
              </>
            }
          >
            <Textarea
              value={joined}
              readOnly
              aria-label={t("generatedLabel")}
              className="min-h-[16rem] font-mono text-success"
            />
          </Panel>
        </div>
      ) : (
        <div className="flex min-h-[20rem] flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <SampleButton
              onClick={() => setValidateInput(`${createUlid()}\nbad-ulid\n${createUlid().toLowerCase()}`)}
            />
            <ClearButton onClick={() => setValidateInput("")} />
          </div>
          <Panel title={t("validate.inputTitle")}>
            <Textarea
              value={validateInput}
              onChange={(e) => setValidateInput(e.target.value)}
              placeholder={t("validate.placeholder")}
              aria-label={t("validate.inputTitle")}
              className="min-h-[10rem]"
            />
          </Panel>
          <Panel title={t("validate.results")}>
            {validations.length === 0 ? (
              <p className="text-sm text-ink-faint">{t("validate.empty")}</p>
            ) : (
              <ul className="space-y-2">
                {validations.map((row) => (
                  <li
                    key={row.line + row.detail}
                    className="rounded-xl border border-line bg-raised px-3 py-2 font-mono text-sm"
                  >
                    <p className={row.ok ? "text-success" : "text-danger-ink"}>{row.line}</p>
                    <p className={`mt-1 text-xs ${row.ok ? "text-ink-muted" : "text-danger-ink"}`}>
                      {row.ok ? t("validate.valid", { detail: row.detail }) : row.detail}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
