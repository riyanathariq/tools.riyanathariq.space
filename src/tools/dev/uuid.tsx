"use client";

import { nanoid as createNanoid } from "nanoid";
import { useCallback, useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { ClearButton, CopyButton, DownloadButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function bytesToUuid(bytes: Uint8Array): string {
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** RFC 9562 UUIDv7 (48-bit Unix ms + random). */
function uuidv7(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const now = Date.now();
  bytes[0] = (now / 2 ** 40) & 0xff;
  bytes[1] = (now / 2 ** 32) & 0xff;
  bytes[2] = (now / 2 ** 24) & 0xff;
  bytes[3] = (now / 2 ** 16) & 0xff;
  bytes[4] = (now / 2 ** 8) & 0xff;
  bytes[5] = now & 0xff;
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToUuid(bytes);
}

type Variant = "rfc" | "microsoft" | "future" | "ncs";

function parseUuidParts(raw: string) {
  const value = raw.trim().toLowerCase();
  if (!UUID_RE.test(value)) return null;
  const hex = value.replace(/-/g, "");
  const version = parseInt(hex[12], 16);
  const variantNibble = parseInt(hex[16], 16);
  const variant: Variant =
    (variantNibble & 0xc) === 0x8
      ? "rfc"
      : (variantNibble & 0xe) === 0xc
        ? "microsoft"
        : (variantNibble & 0xe) === 0xe
          ? "future"
          : "ncs";
  let timestampMs: number | null = null;
  if (version === 7) {
    timestampMs = parseInt(hex.slice(0, 12), 16);
  }
  return { value, version, variant, timestampMs };
}

type UuidTab = "generate" | "validate" | "nanoid";

export default function UuidTool() {
  const t = useT("uuid");
  const [tab, setTab] = useState<UuidTab>("generate");
  const [version, setVersion] = useState<"v4" | "v7">("v4");
  const [count, setCount] = useState(1);
  // Tools load on the client only, so the initial sample can be random.
  const [generated, setGenerated] = useState(() => crypto.randomUUID());
  const [validateInput, setValidateInput] = useState("");
  const [nanoIds, setNanoIds] = useState<string[]>(() => Array.from({ length: 5 }, () => createNanoid(21)));
  const [nanoCount, setNanoCount] = useState(5);
  const [nanoSize, setNanoSize] = useState(21);

  useHandoffText(["uuid"], (text) => {
    setValidateInput(text);
    setTab("validate");
  });

  const generate = useCallback(() => {
    const n = Math.min(100, Math.max(1, count));
    const lines = Array.from({ length: n }, () => (version === "v4" ? crypto.randomUUID() : uuidv7()));
    setGenerated(lines.join("\n"));
  }, [count, version]);

  const generateNano = useCallback(() => {
    setNanoIds(Array.from({ length: Math.min(50, Math.max(1, nanoCount)) }, () => createNanoid(nanoSize)));
  }, [nanoCount, nanoSize]);

  const validations = useMemo(() => {
    const variantLabels: Record<Variant, string> = {
      rfc: "RFC 4122 / 9562",
      microsoft: "Microsoft",
      future: t("validate.variantFuture"),
      ncs: "NCS",
    };
    const lines = validateInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return lines.map((line) => {
      const parsed = parseUuidParts(line);
      if (!parsed) return { line, ok: false as const, detail: t("validate.invalid") };
      const bits = [
        t("validate.version", { n: parsed.version }),
        t("validate.variant", { variant: variantLabels[parsed.variant] }),
      ];
      if (parsed.timestampMs != null && Number.isFinite(parsed.timestampMs)) {
        bits.push(
          t("validate.timestamp", {
            iso: new Date(parsed.timestampMs).toISOString(),
            ms: parsed.timestampMs,
          }),
        );
      }
      if (parsed.value === "00000000-0000-0000-0000-000000000000") bits.push(t("validate.nil"));
      if (parsed.value === "ffffffff-ffff-ffff-ffff-ffffffffffff") bits.push(t("validate.max"));
      return { line, ok: true as const, detail: bits.join(" · ") };
    });
  }, [validateInput, t]);

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        {(
          [
            ["generate", t("tabs.generate")],
            ["validate", t("tabs.validate")],
            ["nanoid", "Nano ID"],
          ] as const
        ).map(([key, label]) => (
          <Button key={key} type="button" variant={tab === key ? "primary" : "outline"} onClick={() => setTab(key)}>
            {label}
          </Button>
        ))}
      </div>

      {tab === "generate" ? (
        <div className="flex min-h-[24rem] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
            {(["v4", "v7"] as const).map((v) => (
              <Button key={v} type="button" variant={version === v ? "primary" : "outline"} onClick={() => setVersion(v)}>
                UUID {v}
              </Button>
            ))}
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
            <Button type="button" onClick={generate}>
              {t("generate")}
            </Button>
          </div>
          <Panel
            title={t("generated")}
            actions={
              <>
                <CopyButton value={generated} />
                <DownloadButton value={generated} filename="uuids.txt" />
              </>
            }
          >
            <Textarea
              value={generated}
              readOnly
              aria-label={t("generatedLabel")}
              className="min-h-[16rem] font-mono text-success"
            />
          </Panel>
        </div>
      ) : tab === "validate" ? (
        <div className="flex min-h-[24rem] flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <SampleButton
              onClick={() =>
                setValidateInput(
                  `${crypto.randomUUID()}\n${uuidv7()}\nnot-a-uuid\n00000000-0000-0000-0000-000000000000`,
                )
              }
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
      ) : (
        <div className="flex min-h-[20rem] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              {t("count")}
              <Input
                type="number"
                min={1}
                max={50}
                value={nanoCount}
                onChange={(e) => setNanoCount(Number(e.target.value) || 1)}
                className="w-20"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              {t("nano.size")}
              <Input
                type="number"
                min={8}
                max={64}
                value={nanoSize}
                onChange={(e) => setNanoSize(Number(e.target.value) || 21)}
                className="w-20"
              />
            </label>
            <Button type="button" onClick={generateNano}>
              {t("generate")}
            </Button>
            <SampleButton
              label={t("nano.sample")}
              onClick={() => {
                setNanoSize(12);
                setNanoIds(Array.from({ length: 5 }, () => createNanoid(12)));
              }}
            />
          </div>
          <Panel title="Nano IDs" actions={<CopyButton value={nanoIds.join("\n")} />}>
            <ul className="space-y-1 font-mono text-sm text-success">
              {nanoIds.map((id) => (
                <li key={id}>{id}</li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
    </>
  );
}
