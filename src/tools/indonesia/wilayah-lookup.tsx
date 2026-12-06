"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

import { ClearButton, Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { normalizeKode, parseKode, resolveKode, type WilayahResolved } from "@/lib/wilayah";
import { ErrorLine, ResultCard } from "@/tools/indonesia/_shared";

export default function WilayahLookup() {
  const t = useT("wilayah-lookup");
  const tc = useT();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WilayahResolved | null>(null);

  const run = async (value?: string) => {
    const kode = normalizeKode(value ?? input);
    if (!kode) {
      setError(t("errors.empty"));
      return;
    }
    // resolveKode throws an English message for a malformed kode; check first so it is translated.
    const parts = parseKode(kode);
    if (parts.level === "invalid" || !parts.provinceId) {
      setResult(null);
      setError(t("errors.invalid"));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const resolved = await resolveKode(kode);
      setResult(resolved);
      setInput(kode);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  const payload = result
    ? {
        kode: result.kode,
        level: result.level,
        province: result.province,
        regency: result.regency,
        district: result.district,
        village: result.village,
        path: result.path,
      }
    : null;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t("input.title")}>
        <div className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">
              {t("input.label")}
            </span>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("input.placeholder")}
              className="font-mono"
              onKeyDown={(e) => {
                if (e.key === "Enter") void run();
              }}
            />
          </label>
          <p className="text-xs text-ink-faint">{t("input.hint")}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy} onClick={() => void run()}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("input.resolve")}
            </Button>
            <Button type="button" variant="ghost" className="h-9" onClick={() => void run("3201011007")}>
              {tc("actions.trySample")}
            </Button>
            <ClearButton
              onClick={() => {
                setInput("");
                setResult(null);
                setError(null);
              }}
            />
          </div>
          <ErrorLine message={error} />
        </div>
      </Panel>
      <Panel title={t("output.title")}>
        {result ? (
          <ResultCard
            t={t}
            title={t("output.level", {
              level: result.level === "invalid" ? result.level : t(`levels.${result.level}`),
            })}
            kode={result.kode}
            path={result.path}
            json={payload}
            apiUrl={result.apiUrl}
            postal={result.village?.postal_code}
          />
        ) : (
          <p className="text-sm text-ink-faint">{t("output.empty")}</p>
        )}
      </Panel>
    </div>
  );
}
