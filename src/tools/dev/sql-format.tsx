"use client";

import { useMemo, useState } from "react";
import { format as formatSql, type SqlLanguage } from "sql-formatter";

import { SampleButton, TextIO } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const SQL_DIALECTS = ["sql", "mysql", "postgresql", "sqlite"] as const satisfies readonly SqlLanguage[];

const SAMPLE = "SELECT id,name FROM users WHERE active=1 ORDER BY created_at DESC";

export default function SqlFormatTool() {
  const t = useT("sql-format");
  const [input, setInput] = useState(SAMPLE);
  const [dialect, setDialect] = useState<SqlLanguage>("sql");
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      return { output: formatSql(input, { language: dialect }), error: null };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : t("errors.formatFailed") };
    }
  }, [input, dialect, t]);

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      outputFilename="query.sql"
      error={error}
      options={
        <div className="flex flex-wrap items-center gap-2">
          {SQL_DIALECTS.map((d) => (
            <Button
              key={d}
              type="button"
              variant={dialect === d ? "primary" : "outline"}
              onClick={() => setDialect(d)}
              className="capitalize"
            >
              {d === "sql" ? t("dialects.standard") : d}
            </Button>
          ))}
          <SampleButton onClick={() => setInput(SAMPLE)} />
        </div>
      }
    />
  );
}
