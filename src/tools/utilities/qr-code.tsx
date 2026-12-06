"use client";

import { Download } from "lucide-react";
import QRCode from "qrcode";
import { useCallback, useEffect, useState } from "react";

import { Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { downloadBlob } from "@/lib/utils";

type EccLevel = "L" | "M" | "Q" | "H";

export default function QrCodeTool() {
  const t = useT("qr-code");
  const tc = useT();
  const [text, setText] = useState("https://riyanathariq.space");
  const [size, setSize] = useState(280);
  const [ecc, setEcc] = useState<EccLevel>("M");
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const hasText = Boolean(text.trim());

  useEffect(() => {
    if (!text.trim()) return;
    QRCode.toDataURL(text, { margin: 2, width: size, errorCorrectionLevel: ecc })
      .then(setDataUrl)
      .catch((e) => {
        setError(e instanceof Error ? e.message : t("errors.failed"));
        setDataUrl("");
      });
  }, [text, size, ecc, t]);

  // Empty text shows the empty state; the last image stays in state until the next one replaces it.
  const qrUrl = hasText ? dataUrl : "";

  const downloadQr = useCallback(() => {
    if (!qrUrl) return;
    fetch(qrUrl)
      .then((r) => r.blob())
      .then((blob) => downloadBlob("qrcode.png", blob));
  }, [qrUrl]);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <label className="text-sm text-ink-muted">
          {t("size")}
          <Input type="number" min={128} max={1024} step={8} value={size} onChange={(e) => setSize(Number(e.target.value))} className="ml-2 inline-block w-24" />
        </label>
        <span className="text-sm text-ink-faint">ECC</span>
        {(["L", "M", "Q", "H"] as const).map((level) => (
          <Button key={level} type="button" variant={ecc === level ? "primary" : "outline"} onClick={() => setEcc(level)}>
            {level}
          </Button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title={t("input")}>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} aria-label={t("input")} className="min-h-[8rem]" />
        </Panel>
        <Panel
          title={t("output")}
          actions={
            qrUrl ? (
              <Button type="button" variant="ghost" className="h-9 min-h-9 px-2.5" onClick={downloadQr}>
                <Download className="size-4" />
                <span className="sr-only sm:not-sr-only sm:inline">{tc("actions.download")}</span>
              </Button>
            ) : undefined
          }
        >
          {error ? <p className="text-sm text-danger-ink">{error}</p> : null}
          {qrUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrUrl} alt={t("alt")} className="mx-auto rounded-xl bg-white p-3" />
          ) : (
            <p className="text-sm text-ink-faint">{t("empty")}</p>
          )}
        </Panel>
      </div>
    </>
  );
}
