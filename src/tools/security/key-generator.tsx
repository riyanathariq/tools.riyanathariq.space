"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, DownloadButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";

type KeyTab = "rsa" | "ecdsa" | "ed25519";

const TAB_LABEL: Record<KeyTab, string> = {
  rsa: "RSA",
  ecdsa: "ECDSA (P-256)",
  ed25519: "Ed25519",
};

function pemFromBuffer(label: string, buf: ArrayBuffer): string {
  const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
  const lines = b64.match(/.{1,64}/g)?.join("\n") ?? b64;
  return `-----BEGIN ${label}-----\n${lines}\n-----END ${label}-----`;
}

export default function KeyGeneratorTool() {
  const t = useT("key-generator");
  const [tab, setTab] = useState<KeyTab>("rsa");
  const [rsaSize, setRsaSize] = useState<2048 | 4096>(2048);
  const [publicPem, setPublicPem] = useState("");
  const [privatePem, setPrivatePem] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let pub = "";
      let priv = "";
      if (tab === "rsa") {
        const pair = await crypto.subtle.generateKey(
          {
            name: "RSA-OAEP",
            modulusLength: rsaSize,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256",
          },
          true,
          ["encrypt", "decrypt"],
        );
        const pubBuf = await crypto.subtle.exportKey("spki", pair.publicKey);
        const privBuf = await crypto.subtle.exportKey("pkcs8", pair.privateKey);
        pub = pemFromBuffer("PUBLIC KEY", pubBuf);
        priv = pemFromBuffer("PRIVATE KEY", privBuf);
      } else if (tab === "ecdsa") {
        const pair = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" },
          true,
          ["sign", "verify"],
        );
        const pubBuf = await crypto.subtle.exportKey("spki", pair.publicKey);
        const privBuf = await crypto.subtle.exportKey("pkcs8", pair.privateKey);
        pub = pemFromBuffer("PUBLIC KEY", pubBuf);
        priv = pemFromBuffer("PRIVATE KEY", privBuf);
      } else {
        const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
        const pubBuf = await crypto.subtle.exportKey("spki", pair.publicKey);
        const privBuf = await crypto.subtle.exportKey("pkcs8", pair.privateKey);
        pub = pemFromBuffer("PUBLIC KEY", pubBuf);
        priv = pemFromBuffer("PRIVATE KEY", privBuf);
      }
      setPublicPem(pub);
      setPrivatePem(priv);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.failed"));
      setPublicPem("");
      setPrivatePem("");
    } finally {
      setLoading(false);
    }
  }, [tab, rsaSize, t]);

  return (
    <div className="flex min-h-[28rem] flex-col gap-3">
      <p className="rounded-xl border border-premium/40 bg-premium-soft px-3 py-2 text-sm text-premium-ink">
        {t("localNote")}
      </p>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        {(["rsa", "ecdsa", "ed25519"] as const).map((k) => (
          <Button
            key={k}
            type="button"
            variant={tab === k ? "primary" : "outline"}
            onClick={() => setTab(k)}
          >
            {TAB_LABEL[k]}
          </Button>
        ))}
        {tab === "rsa" ? (
          <>
            {([2048, 4096] as const).map((s) => (
              <Button
                key={s}
                type="button"
                variant={rsaSize === s ? "primary" : "outline"}
                onClick={() => setRsaSize(s)}
              >
                {t("bits", { n: s })}
              </Button>
            ))}
            <span className="text-xs text-ink-faint">RSA-OAEP · SHA-256</span>
          </>
        ) : null}
        <Button type="button" onClick={generate} disabled={loading}>
          {loading ? t("generating") : t("generate")}
        </Button>
      </div>

      {error ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
          {error}
        </p>
      ) : null}

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Panel
          title={t("publicKey")}
          actions={
            publicPem ? (
              <>
                <CopyButton value={publicPem} />
                <DownloadButton value={publicPem} filename="public.pem" />
              </>
            ) : undefined
          }
        >
          <Textarea
            value={publicPem}
            readOnly
            placeholder={t("publicPlaceholder")}
            aria-label={t("publicKey")}
            className="min-h-[16rem] font-mono text-xs"
          />
        </Panel>
        <Panel
          title={t("privateKey")}
          actions={
            privatePem ? (
              <>
                <CopyButton value={privatePem} />
                <DownloadButton value={privatePem} filename="private.pem" />
              </>
            ) : undefined
          }
        >
          <Textarea
            value={privatePem}
            readOnly
            placeholder={t("privatePlaceholder")}
            aria-label={t("privateKey")}
            className="min-h-[16rem] font-mono text-xs"
          />
        </Panel>
      </div>
    </div>
  );
}
