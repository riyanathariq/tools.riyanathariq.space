"use client";

import { Fragment, type ReactNode } from "react";

import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import type { Translate } from "@/i18n/client";
import { copyText } from "@/lib/utils";

/** Renders a translated sentence with {slot} placeholders replaced by nodes. */
export function rich(text: string, slots: Record<string, ReactNode>): ReactNode {
  return text.split(/(\{\w+\})/).map((part, i) => {
    const m = /^\{(\w+)\}$/.exec(part);
    return <Fragment key={i}>{m && m[1] in slots ? slots[m[1]] : part}</Fragment>;
  });
}

export function ErrorLine({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="text-sm text-danger-ink">{message}</p>;
}

/**
 * Shared by Explorer and Lookup. `t` is the calling tool's translator; both tools carry the same
 * `result.*` keys in their dictionaries.
 */
export function ResultCard({
  t,
  title,
  kode,
  path,
  json,
  apiUrl,
  postal,
}: {
  t: Translate;
  title: string;
  kode: string;
  path: string[];
  json: unknown;
  apiUrl: string;
  postal?: string;
}) {
  const { toast } = useToast();
  const pathText = path.join(" › ");
  const jsonText = JSON.stringify(json, null, 2);

  const copy = async (label: string, value: string) => {
    if (!value) return;
    await copyText(value);
    toast(t("result.copied", { label }));
  };

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-raised p-4">
      <div>
        <p className="text-xs font-medium tracking-wide text-ink-faint uppercase">{title}</p>
        <p className="mt-1 font-mono text-lg text-ink">{kode || "—"}</p>
        <p className="mt-1 text-sm text-ink-muted">{pathText || t("result.selectRegion")}</p>
        {postal ? (
          <p className="mt-1 text-sm text-ink-muted">
            {t("result.postal")} <span className="font-mono text-ink">{postal}</span>
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Button type="button" variant="ghost" className="h-9 min-h-9 px-2.5" disabled={!kode} onClick={() => void copy(t("result.labels.kode"), kode)}>
          {t("result.copyKode")}
        </Button>
        <Button type="button" variant="ghost" className="h-9 min-h-9 px-2.5" disabled={!pathText} onClick={() => void copy(t("result.labels.path"), pathText)}>
          {t("result.copyPath")}
        </Button>
        <Button type="button" variant="ghost" className="h-9 min-h-9 px-2.5" disabled={!json || jsonText === "null"} onClick={() => void copy("JSON", jsonText)}>
          {t("result.copyJson")}
        </Button>
        <Button type="button" variant="ghost" className="h-9 min-h-9 px-2.5" disabled={!apiUrl} onClick={() => void copy(t("result.labels.apiUrl"), apiUrl)}>
          {t("result.copyApiUrl")}
        </Button>
      </div>
      <pre className="max-h-56 overflow-auto rounded-xl border border-line bg-sunken p-3 text-xs text-ink-muted">
        {jsonText}
      </pre>
      {apiUrl ? <p className="break-all font-mono text-[11px] text-ink-faint">{apiUrl}</p> : null}
    </div>
  );
}
