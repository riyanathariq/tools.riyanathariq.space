"use client";

import { importSPKI, jwtVerify, SignJWT } from "jose";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { ClearButton, CopyButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const JWT_SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
const JWT_SAMPLE_SECRET = "your-256-bit-secret";

type JwtTab = "decoder" | "encoder";
type JwtEncoderAlg = "HS256" | "HS384" | "HS512";
type VerifyStatus = "verified" | "failed" | "skipped";

/** Thrown when the token does not have three dot-separated parts. */
class JwtFormatError extends Error {}

function decodeBase64Url(part: string): string {
  const padded = part + "=".repeat((4 - (part.length % 4)) % 4);
  return atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
}

function parseJwtParts(token: string) {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new JwtFormatError("Invalid JWT format (expected 3 parts)");
  const header = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
  const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
  return { parts, header, payload };
}

function formatUnixTime(sec: number): string {
  return new Date(sec * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

function StatusChip({ label, tone }: { label: string; tone: "ok" | "warn" | "bad" | "neutral" }) {
  const tones = {
    ok: "border-success/40 bg-success-soft text-success",
    warn: "border-premium/40 bg-premium-soft text-premium-ink",
    bad: "border-danger bg-danger-soft text-danger-ink",
    neutral: "border-line bg-raised text-ink-muted",
  };
  return <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone])}>{label}</span>;
}

function TimeClaims({ payload }: { payload: Record<string, unknown> }) {
  const t = useT("jwt");
  const [now] = useState(() => Math.floor(Date.now() / 1000));
  const claims: { key: string; label: string; badge?: string; tone?: "ok" | "warn" | "bad" }[] = [];

  for (const key of ["iat", "nbf", "exp"] as const) {
    const raw = payload[key];
    if (typeof raw !== "number") continue;
    const label = `${key.toUpperCase()}: ${formatUnixTime(raw)} (${raw})`;
    if (key === "exp" && raw < now) {
      claims.push({ key, label, badge: t("claims.expired"), tone: "bad" });
    } else if (key === "nbf" && raw > now) {
      claims.push({ key, label, badge: t("claims.notYetValid"), tone: "warn" });
    } else if (key === "exp" && raw >= now) {
      claims.push({ key, label, badge: t("claims.valid"), tone: "ok" });
    } else {
      claims.push({ key, label });
    }
  }

  if (!claims.length) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {claims.map((c) => (
        <div
          key={c.key}
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line bg-raised px-2.5 py-1.5 text-xs text-ink-muted"
        >
          <span className="font-mono">{c.label}</span>
          {c.badge ? <StatusChip label={c.badge} tone={c.tone ?? "neutral"} /> : null}
        </div>
      ))}
    </div>
  );
}

const DEFAULT_ENCODER_PAYLOAD = `{
  "sub": "1234567890",
  "name": "John Doe",
  "iat": 1516239022
}`;

export default function JwtTool() {
  const t = useT("jwt");
  const [tab, setTab] = useState<JwtTab>("decoder");

  // Decoder state
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [publicKey, setPublicKey] = useState("");
  // Result of the last async signature check, tagged with the inputs it was made for.
  const [verifyResult, setVerifyResult] = useState<{
    key: string;
    status: "verified" | "failed";
    error: string | null;
  } | null>(null);

  // Encoder state
  const [encAlg, setEncAlg] = useState<JwtEncoderAlg>("HS256");
  const [encSecret, setEncSecret] = useState("");
  const [encPayload, setEncPayload] = useState(DEFAULT_ENCODER_PAYLOAD);
  const [encodedToken, setEncodedToken] = useState("");
  const [encodeError, setEncodeError] = useState<string | null>(null);
  const [encoding, setEncoding] = useState(false);

  useHandoffText(["jwt"], (text) => {
    setTab("decoder");
    setToken(text);
  });

  const trimmed = token.trim();

  const decoded = useMemo(() => {
    if (!trimmed) return null;
    try {
      const { header, payload } = parseJwtParts(trimmed);
      return {
        ok: true as const,
        headerJson: JSON.stringify(header, null, 2),
        payloadJson: JSON.stringify(payload, null, 2),
        payloadObj: payload,
        headerAlg: typeof header.alg === "string" ? header.alg : null,
      };
    } catch (e) {
      return {
        ok: false as const,
        error:
          e instanceof JwtFormatError
            ? t("errors.parts")
            : e instanceof Error
              ? e.message
              : t("errors.decodeFailed"),
      };
    }
  }, [trimmed, t]);

  const structureValid = decoded?.ok === true;
  const decodeError = decoded && !decoded.ok ? decoded.error : null;
  const headerJson = decoded?.ok ? decoded.headerJson : "";
  const payloadJson = decoded?.ok ? decoded.payloadJson : "";
  const payloadObj = decoded?.ok ? decoded.payloadObj : null;
  const headerAlg = decoded?.ok ? decoded.headerAlg : null;

  // Which check applies: HMAC with a secret, RS256/ES256 with a public key, or none.
  const alg = headerAlg ?? "";
  const verifyMode: "hmac" | "asym" | null = !structureValid
    ? null
    : ["HS256", "HS384", "HS512"].includes(alg) && secret.trim().length > 0
      ? "hmac"
      : ["RS256", "ES256"].includes(alg) && publicKey.trim().length > 0
        ? "asym"
        : null;
  const verifyKey = verifyMode ? JSON.stringify([trimmed, verifyMode, secret, publicKey]) : null;

  useEffect(() => {
    if (!verifyKey || !verifyMode) return;
    let cancelled = false;
    (async () => {
      try {
        if (verifyMode === "hmac") {
          await jwtVerify(trimmed, new TextEncoder().encode(secret.trim()), {
            algorithms: [alg as JwtEncoderAlg],
          });
        } else {
          const key = await importSPKI(publicKey.trim(), alg);
          await jwtVerify(trimmed, key, { algorithms: [alg] });
        }
        if (!cancelled) setVerifyResult({ key: verifyKey, status: "verified", error: null });
      } catch (e) {
        if (!cancelled) {
          setVerifyResult({
            key: verifyKey,
            status: "failed",
            error: e instanceof Error ? e.message : t("errors.verifyFailed"),
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [verifyKey, verifyMode, trimmed, secret, publicKey, alg, t]);

  const current = verifyKey && verifyResult?.key === verifyKey ? verifyResult : null;
  const verifyStatus: VerifyStatus = current?.status ?? "skipped";
  const verifyError = current?.error ?? null;

  const signToken = useCallback(async () => {
    setEncoding(true);
    setEncodeError(null);
    try {
      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(encPayload) as Record<string, unknown>;
      } catch {
        throw new Error(t("errors.payloadJson"));
      }
      if (!encSecret.trim()) throw new Error(t("errors.secretRequired"));
      const jwt = await new SignJWT(payload)
        .setProtectedHeader({ alg: encAlg, typ: "JWT" })
        .sign(new TextEncoder().encode(encSecret.trim()));
      setEncodedToken(jwt);
    } catch (e) {
      setEncodeError(e instanceof Error ? e.message : t("errors.encodeFailed"));
      setEncodedToken("");
    } finally {
      setEncoding(false);
    }
  }, [encAlg, encSecret, encPayload, t]);

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        {(["decoder", "encoder"] as const).map((key) => (
          <Button
            key={key}
            type="button"
            variant={tab === key ? "primary" : "outline"}
            onClick={() => setTab(key)}
          >
            {t(`tabs.${key}`)}
          </Button>
        ))}
      </div>

      {tab === "decoder" ? (
        <div className="flex min-h-[28rem] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip
              label={
                structureValid
                  ? t("status.validStructure")
                  : token.trim()
                    ? t("status.invalidStructure")
                    : t("status.noToken")
              }
              tone={structureValid ? "ok" : token.trim() ? "bad" : "neutral"}
            />
            {headerAlg ? <StatusChip label={`alg: ${headerAlg}`} tone="neutral" /> : null}
            {verifyStatus === "verified" ? (
              <StatusChip label={t("status.verified")} tone="ok" />
            ) : verifyStatus === "failed" ? (
              <StatusChip label={t("status.failed")} tone="bad" />
            ) : structureValid ? (
              <StatusChip label={t("status.skipped")} tone="neutral" />
            ) : null}
          </div>

          <div className="flex flex-wrap items-end gap-2 rounded-2xl border border-line bg-raised p-3">
            <div className="min-w-[12rem] flex-1">
              <label htmlFor="jwt-secret" className="mb-1 block text-xs text-ink-faint">
                {t("decoder.secretLabel")}
              </label>
              <Input
                id="jwt-secret"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder={t("decoder.secretPlaceholder")}
                type="password"
              />
            </div>
            <div className="min-w-[12rem] flex-1">
              <label htmlFor="jwt-public-key" className="mb-1 block text-xs text-ink-faint">
                {t("decoder.publicKeyLabel")}
              </label>
              <Input
                id="jwt-public-key"
                value={publicKey}
                onChange={(e) => setPublicKey(e.target.value)}
                placeholder={t("decoder.publicKeyPlaceholder")}
                className="font-mono text-xs"
              />
            </div>
            <SampleButton
              label={t("decoder.sample")}
              onClick={() => {
                setToken(JWT_SAMPLE);
                setSecret(JWT_SAMPLE_SECRET);
              }}
            />
          </div>

          {decodeError ? (
            <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
              {decodeError}
            </p>
          ) : null}
          {verifyError && verifyStatus === "failed" ? (
            <p className="rounded-xl border border-premium/40 bg-premium-soft px-3 py-2 text-sm text-premium-ink">
              {verifyError}
            </p>
          ) : null}

          <Panel title={t("panels.encoded")} actions={<ClearButton onClick={() => setToken("")} />}>
            <Textarea
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder={t("decoder.tokenPlaceholder")}
              aria-label={t("panels.encoded")}
              className="min-h-[6rem] font-mono text-xs"
            />
          </Panel>

          <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
            <Panel title={t("panels.header")} actions={headerJson ? <CopyButton value={headerJson} /> : undefined}>
              <Textarea
                value={headerJson}
                readOnly
                placeholder={t("decoder.headerPlaceholder")}
                aria-label={t("panels.header")}
                className="min-h-[12rem] font-mono text-xs"
              />
            </Panel>
            <Panel title={t("panels.payload")} actions={payloadJson ? <CopyButton value={payloadJson} /> : undefined}>
              <Textarea
                value={payloadJson}
                readOnly
                placeholder={t("decoder.payloadPlaceholder")}
                aria-label={t("panels.payload")}
                className="min-h-[12rem] font-mono text-xs"
              />
              {payloadObj ? <TimeClaims key={payloadJson} payload={payloadObj} /> : null}
            </Panel>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[28rem] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
            {(["HS256", "HS384", "HS512"] as const).map((a) => (
              <Button
                key={a}
                type="button"
                variant={encAlg === a ? "primary" : "outline"}
                onClick={() => setEncAlg(a)}
              >
                {a}
              </Button>
            ))}
            <label className="flex flex-1 items-center gap-2 text-sm text-ink-muted">
              {t("encoder.secret")}
              <Input
                value={encSecret}
                onChange={(e) => setEncSecret(e.target.value)}
                placeholder={t("encoder.secretPlaceholder")}
                type="password"
                className="max-w-md"
              />
            </label>
            <Button type="button" onClick={signToken} disabled={encoding}>
              {encoding ? t("encoder.signing") : t("encoder.sign")}
            </Button>
          </div>

          {encodeError ? (
            <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
              {encodeError}
            </p>
          ) : null}

          <Panel title={t("panels.payloadJson")} actions={<ClearButton onClick={() => setEncPayload("")} />}>
            <Textarea
              value={encPayload}
              onChange={(e) => setEncPayload(e.target.value)}
              placeholder='{ "sub": "1234567890" }'
              aria-label={t("panels.payloadJson")}
              className="min-h-[12rem] font-mono text-xs"
            />
          </Panel>

          <Panel title={t("panels.encoded")} actions={encodedToken ? <CopyButton value={encodedToken} /> : undefined}>
            <Textarea
              value={encodedToken}
              readOnly
              placeholder={t("encoder.tokenPlaceholder")}
              aria-label={t("panels.encoded")}
              className="min-h-[6rem] font-mono text-xs"
            />
          </Panel>
        </div>
      )}
    </>
  );
}
