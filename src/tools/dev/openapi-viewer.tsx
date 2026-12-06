"use client";

import { load } from "js-yaml";
import { useMemo, useState } from "react";

import { ClearButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";

const textareaClass = "min-h-[16rem] font-mono text-sm lg:min-h-[20rem]";

function parseOpenApiInput(input: string, emptyMessage: string): unknown {
  const trimmed = input.trim();
  if (!trimmed) throw new Error(emptyMessage);
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);
  return load(trimmed);
}

const OPENAPI_SAMPLE = `openapi: 3.0.0
info:
  title: Sample API
  version: 1.0.0
paths:
  /users:
    get:
      summary: List users
      operationId: listUsers
    post:
      summary: Create user
  /users/{id}:
    get:
      summary: Get user by ID
    delete:
      summary: Delete user
`;

const HTTP_METHODS = new Set(["get", "put", "post", "delete", "options", "head", "patch", "trace"]);

type OpenApiEndpoint = {
  path: string;
  method: string;
  summary?: string;
  operationId?: string;
};

export default function OpenapiViewerTool() {
  const t = useT("openapi-viewer");
  const [input, setInput] = useState(OPENAPI_SAMPLE);

  const { info, endpoints, error } = useMemo(() => {
    if (!input.trim()) {
      return { info: null as Record<string, unknown> | null, endpoints: [] as OpenApiEndpoint[], error: null as string | null };
    }
    try {
      const doc = parseOpenApiInput(input, t("errors.empty")) as {
        info?: Record<string, unknown>;
        paths?: Record<string, Record<string, { summary?: string; operationId?: string }>>;
      };
      const paths = doc.paths ?? {};
      const list: OpenApiEndpoint[] = [];
      for (const [path, ops] of Object.entries(paths)) {
        for (const [method, detail] of Object.entries(ops)) {
          if (!HTTP_METHODS.has(method.toLowerCase())) continue;
          list.push({
            path,
            method: method.toUpperCase(),
            summary: detail.summary,
            operationId: detail.operationId,
          });
        }
      }
      list.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
      return { info: doc.info ?? null, endpoints: list, error: null };
    } catch (e) {
      return {
        info: null,
        endpoints: [] as OpenApiEndpoint[],
        error: e instanceof Error ? e.message : t("errors.invalid"),
      };
    }
  }, [input, t]);

  return (
    <div className="flex min-h-[28rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <SampleButton onClick={() => setInput(OPENAPI_SAMPLE)} />
        <ClearButton onClick={() => setInput("")} />
      </div>
      {error ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">{error}</p>
      ) : null}
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Panel title={t("input")}>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("placeholder")}
            aria-label={t("input")}
            className={textareaClass}
          />
        </Panel>
        <Panel title={t("operations")}>
          {info ? (
            <div className="mb-4 rounded-xl border border-line bg-sunken p-3 text-sm">
              <p className="font-medium text-ink">{String(info.title ?? t("untitled"))}</p>
              {info.version != null ? (
                <p className="mt-1 text-ink-faint">{t("version", { version: String(info.version) })}</p>
              ) : null}
              {info.description ? <p className="mt-2 text-ink-muted">{String(info.description)}</p> : null}
            </div>
          ) : null}
          <div className="max-h-[22rem] space-y-2 overflow-auto">
            {endpoints.length === 0 ? (
              <p className="text-sm text-ink-faint">{t("empty")}</p>
            ) : (
              endpoints.map((ep) => (
                <div key={`${ep.method}-${ep.path}`} className="rounded-xl border border-line bg-sunken p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-success-soft px-2 py-0.5 font-mono text-xs font-semibold text-success">
                      {ep.method}
                    </span>
                    <span className="font-mono text-sm text-ink">{ep.path}</span>
                  </div>
                  {ep.summary ? <p className="mt-2 text-sm text-ink-muted">{ep.summary}</p> : null}
                  {ep.operationId ? <p className="mt-1 font-mono text-xs text-ink-faint">{ep.operationId}</p> : null}
                </div>
              ))
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
