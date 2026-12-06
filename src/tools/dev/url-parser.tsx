"use client";

import { useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { ClearButton, CopyButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

const URL_SAMPLE = "https://user:pass@example.com:8080/api/v1/search?q=hello&page=2#results";

type QueryParam = { key: string; value: string };

function paramsOf(input: string): QueryParam[] {
  if (!input.trim()) return [];
  try {
    const url = new URL(input.trim());
    const next: QueryParam[] = [];
    url.searchParams.forEach((value, key) => next.push({ key, value }));
    return next;
  } catch {
    return [];
  }
}

export default function UrlParserTool() {
  const t = useT("url-parser");
  const tc = useT();
  const [input, setInputValue] = useState(URL_SAMPLE);
  const [params, setParams] = useState<QueryParam[]>(() => paramsOf(URL_SAMPLE));

  // Editing the URL resets the editable parameter rows to the URL's own query.
  const setInput = (value: string) => {
    setInputValue(value);
    setParams(paramsOf(value));
  };

  useHandoffText(["url"], (text) => setInput(text));

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const url = new URL(input.trim());
      return {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || (url.protocol === "https:" ? "443" : url.protocol === "http:" ? "80" : ""),
        pathname: url.pathname,
        hash: url.hash,
        username: url.username,
        password: url.password,
      };
    } catch {
      return null;
    }
  }, [input]);

  const parseError = useMemo(() => {
    if (!input.trim()) return null;
    try {
      new URL(input.trim());
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : t("errors.invalid");
    }
  }, [input, t]);

  const rebuilt = useMemo(() => {
    if (!parsed) return "";
    try {
      const proto = parsed.protocol || "https:";
      const url = new URL(`${proto}//${parsed.hostname}`);
      if (parsed.port && parsed.port !== "80" && parsed.port !== "443") url.port = parsed.port;
      if (parsed.username) url.username = parsed.username;
      if (parsed.password) url.password = parsed.password;
      url.pathname = parsed.pathname || "/";
      url.hash = parsed.hash;
      url.search = "";
      for (const { key, value } of params) {
        if (key) url.searchParams.append(key, value);
      }
      return url.toString();
    } catch {
      return "";
    }
  }, [parsed, params]);

  return (
    <div className="flex min-h-[28rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="https://example.com/path?q=1"
          aria-label={t("input")}
          className="min-w-[16rem] flex-1 font-mono"
        />
        <SampleButton onClick={() => setInput(URL_SAMPLE)} />
        <ClearButton onClick={() => setInput("")} />
      </div>
      {parseError ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
          {parseError}
        </p>
      ) : null}
      {parsed ? (
        <>
          <Panel title={t("components")}>
            <dl className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["protocol", parsed.protocol],
                  ["host", parsed.hostname],
                  ["port", parsed.port || "—"],
                  ["path", parsed.pathname],
                  ["hash", parsed.hash || "—"],
                  ["user", parsed.username || "—"],
                  ["password", parsed.password ? "••••" : "—"],
                ] as const
              ).map(([key, value]) => (
                <div key={key} className="rounded-xl border border-line bg-sunken p-3">
                  <dt className="text-xs uppercase tracking-wide text-ink-faint">{t(`fields.${key}`)}</dt>
                  <dd className="mt-1 break-all font-mono text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel
            title={t("query")}
            actions={
              <Button type="button" variant="outline" onClick={() => setParams((p) => [...p, { key: "", value: "" }])}>
                {t("addRow")}
              </Button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-ink-faint">
                    <th className="pb-2 pr-3 font-medium">{t("key")}</th>
                    <th className="pb-2 pr-3 font-medium">{t("value")}</th>
                    <th className="pb-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {params.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-4 text-ink-faint">
                        {t("noParams")}
                      </td>
                    </tr>
                  ) : (
                    params.map((row, i) => (
                      <tr key={i} className="border-b border-line">
                        <td className="py-2 pr-3">
                          <Input
                            aria-label={t("paramName", { n: i + 1 })}
                            value={row.key}
                            onChange={(e) => {
                              const next = [...params];
                              next[i] = { ...next[i]!, key: e.target.value };
                              setParams(next);
                            }}
                            className="font-mono"
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <Input
                            aria-label={t("paramValue", { n: i + 1 })}
                            value={row.value}
                            onChange={(e) => {
                              const next = [...params];
                              next[i] = { ...next[i]!, value: e.target.value };
                              setParams(next);
                            }}
                            className="font-mono"
                          />
                        </td>
                        <td className="py-2">
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-9 min-h-9"
                            onClick={() => setParams(params.filter((_, j) => j !== i))}
                          >
                            {tc("actions.remove")}
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Panel>
          {rebuilt ? (
            <Panel title={t("rebuilt")} actions={<CopyButton value={rebuilt} />}>
              <p className="break-all font-mono text-sm text-success">{rebuilt}</p>
            </Panel>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
