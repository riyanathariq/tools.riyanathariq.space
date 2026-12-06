"use client";

import { CronExpressionParser } from "cron-parser";
import cronstrue from "cronstrue";
import { useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const CRON_SAMPLES_5 = ["0 9 * * 1-5", "*/5 * * * *", "0 0 1 * *", "0 12 * * 0"];
const CRON_SAMPLES_6 = ["0 0 9 * * 1-5", "0 */30 * * * *", "0 0 0 1 * *", "0 0 12 * * 0"];

export default function CronTool() {
  const t = useT("cron");
  const [sixField, setSixField] = useState(false);
  const [expr, setExpr] = useState("0 9 * * 1-5");

  // A handed-over expression picks the mode that fits its field count.
  useHandoffText(["cron"], (text) => {
    setExpr(text);
    setSixField(text.trim().split(/\s+/).length === 6);
  });

  const { output, error } = useMemo(() => {
    if (!expr.trim()) return { output: "", error: null as string | null };
    const trimmed = expr.trim();
    const fields = trimmed.split(/\s+/);
    try {
      if (sixField && fields.length !== 6) {
        throw new Error(t("errors.sixField"));
      }
      if (!sixField && fields.length === 6) {
        throw new Error(t("errors.fiveField"));
      }
      const human = cronstrue.toString(trimmed, { throwExceptionOnParseError: true });
      const interval = CronExpressionParser.parse(trimmed);
      const next: string[] = [];
      for (let i = 0; i < 5; i++) {
        next.push(interval.next().toDate().toString());
      }
      const modeNote = sixField ? t("output.modeSix") : t("output.modeFive");
      return {
        output: `${modeNote}\n\n${human}\n\n${t("output.nextRuns")}\n${next.map((d, i) => `${i + 1}. ${d}`).join("\n")}`,
        error: null,
      };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : t("errors.invalid") };
    }
  }, [expr, sixField, t]);

  const samples = sixField ? CRON_SAMPLES_6 : CRON_SAMPLES_5;

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <Button
          type="button"
          variant={!sixField ? "primary" : "outline"}
          onClick={() => {
            setSixField(false);
            if (expr.trim().split(/\s+/).length === 6) setExpr("0 9 * * 1-5");
          }}
        >
          {t("modes.five")}
        </Button>
        <Button
          type="button"
          variant={sixField ? "primary" : "outline"}
          onClick={() => {
            setSixField(true);
            if (expr.trim().split(/\s+/).length === 5) setExpr("0 0 9 * * 1-5");
          }}
        >
          {t("modes.six")}
        </Button>
        <span className="text-xs text-ink-faint">{t("note")}</span>
      </div>
      <TextIO
        input={expr}
        output={output}
        onInputChange={setExpr}
        onClear={() => setExpr("")}
        inputLabel={sixField ? t("inputSix") : t("input")}
        outputFilename="cron.txt"
        error={error}
        options={
          <div className="flex flex-wrap gap-2">
            {samples.map((s) => (
              <SampleButton key={s} label={s} onClick={() => setExpr(s)} />
            ))}
          </div>
        }
      />
    </>
  );
}
