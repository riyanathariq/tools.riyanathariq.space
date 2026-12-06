"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SampleButton, TextIO } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { formatDigest, hexFromBuffer, type OutputFormat } from "@/tools/security/_shared";

const HMAC_SAMPLES = [
  { message: "hello world", key: "secret" },
  { message: "test", key: "key123" },
];

type HmacAlg = "HS256" | "HS384" | "HS512";

async function hmacDigest(
  alg: HmacAlg,
  key: string,
  message: string,
): Promise<string> {
  const hashMap: Record<HmacAlg, "SHA-256" | "SHA-384" | "SHA-512"> = {
    HS256: "SHA-256",
    HS384: "SHA-384",
    HS512: "SHA-512",
  };
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: hashMap[alg] },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message));
  return hexFromBuffer(sig);
}

export default function HmacTool() {
  const t = useT("hmac");
  const [input, setInput] = useState("");
  const [key, setKey] = useState("");
  const [alg, setAlg] = useState<HmacAlg>("HS256");
  const [format, setFormat] = useState<OutputFormat>("hex");
  const [rawHex, setRawHex] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ready = Boolean(input && key);

  useEffect(() => {
    if (!input || !key) return;
    hmacDigest(alg, key, input)
      .then((h) => {
        setRawHex(h);
        setError(null);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : t("errors.failed"));
        setRawHex("");
      });
  }, [input, key, alg, t]);

  // Without both message and key nothing shows; the last result stays in state until replaced.
  const output = ready && rawHex ? formatDigest(rawHex, format) : "";

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <label className="text-sm text-ink-muted">{t("secretKey")}</label>
        <Input
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={t("secretKeyPlaceholder")}
          aria-label={t("secretKey")}
          className="max-w-md flex-1"
        />
        {(["HS256", "HS384", "HS512"] as const).map((a) => (
          <Button
            key={a}
            type="button"
            variant={alg === a ? "primary" : "outline"}
            onClick={() => setAlg(a)}
          >
            {a}
          </Button>
        ))}
        <span className="mx-1 h-5 w-px bg-sunken" />
        {(["hex", "base64"] as const).map((f) => (
          <Button
            key={f}
            type="button"
            variant={format === f ? "primary" : "outline"}
            onClick={() => setFormat(f)}
          >
            {f}
          </Button>
        ))}
        {HMAC_SAMPLES.map((s) => (
          <SampleButton
            key={s.message}
            label={s.message}
            onClick={() => {
              setInput(s.message);
              setKey(s.key);
            }}
          />
        ))}
      </div>
      <TextIO
        input={input}
        output={output}
        onInputChange={setInput}
        onClear={() => setInput("")}
        inputLabel={t("message")}
        outputFilename="hmac.txt"
        error={ready ? error : null}
      />
    </>
  );
}
