"use client";

import { CheckCircle2, Code2, Eye, KeyRound, Loader2, Send, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

import { CloudGate } from "@/components/cloud-gate";
import { Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import {
  checkSmtpAuth,
  testSmtp,
  type SmtpAuthCheckResult,
  type SmtpTestResult,
} from "@/lib/api";
import { cn } from "@/lib/utils";

const PRESETS: Record<string, { host: string; port: string; security: "starttls" | "ssl" | "none" }> =
  {
    custom: { host: "", port: "587", security: "starttls" },
    gmail: { host: "smtp.gmail.com", port: "587", security: "starttls" },
    outlook: { host: "smtp.office365.com", port: "587", security: "starttls" },
    ses: { host: "email-smtp.us-east-1.amazonaws.com", port: "587", security: "starttls" },
    sendgrid: { host: "smtp.sendgrid.net", port: "587", security: "starttls" },
  };

type MobilePane = "editor" | "preview";

function looksLikeHtml(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPreviewSrcDoc(body: string, emptyText: string): string {
  const trimmed = body.trim();
  if (!trimmed) {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:28px;font-family:ui-sans-serif,system-ui,sans-serif;color:#71717a;background:#fff;font-size:14px;line-height:1.6;">${escapeHtml(emptyText)}</body></html>`;
  }
  if (looksLikeHtml(trimmed)) {
    if (/<html[\s>]/i.test(trimmed)) return trimmed;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:16px;font-family:ui-sans-serif,system-ui,sans-serif;color:#18181b;background:#fff;">${trimmed}</body></html>`;
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:28px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;word-break:break-word;color:#18181b;background:#fff;font-size:13px;line-height:1.65;">${escapeHtml(trimmed)}</body></html>`;
}

function parsePort(port: string): number | null {
  const portNum = Number.parseInt(port.trim(), 10);
  if (!Number.isFinite(portNum) || portNum < 1 || portNum > 65535) return null;
  return portNum;
}

export default function SmtpTester() {
  const t = useT("smtp-tester");
  const [preset, setPreset] = useState("custom");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("587");
  const [security, setSecurity] = useState<"starttls" | "ssl" | "none">("starttls");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("SMTP test from tools.riyanathariq.space");
  const [text, setText] = useState(
    "<p>Hello — this is an <strong>SMTP test</strong> from tools.riyanathariq.space.</p>",
  );
  const [mobilePane, setMobilePane] = useState<MobilePane>("editor");
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [authResult, setAuthResult] = useState<SmtpAuthCheckResult | null>(null);
  const [sendResult, setSendResult] = useState<SmtpTestResult | null>(null);

  const emptyPreview = t("body.emptyPreview");
  const previewSrcDoc = useMemo(() => buildPreviewSrcDoc(text, emptyPreview), [text, emptyPreview]);
  const busy = sending || checking;

  const applyPreset = (key: string) => {
    setPreset(key);
    const p = PRESETS[key] ?? PRESETS.custom;
    setHost(p.host);
    setPort(p.port);
    setSecurity(p.security);
    setAuthResult(null);
  };

  const onSecurityChange = (s: "starttls" | "ssl" | "none") => {
    setSecurity(s);
    setPreset("custom");
    setAuthResult(null);
  };

  const onCheckAuth = async () => {
    const portNum = parsePort(port);
    if (portNum === null) {
      setAuthResult({ ok: false, error: t("errors.port") });
      return;
    }
    if (!host.trim() || !username.trim() || !password) {
      setAuthResult({ ok: false, error: t("errors.authRequired") });
      return;
    }

    setChecking(true);
    setAuthResult(null);
    try {
      const res = await checkSmtpAuth({
        host,
        port: portNum,
        security,
        username,
        password,
      });
      setAuthResult(res);
    } catch (e) {
      setAuthResult({
        ok: false,
        error: e instanceof Error ? e.message : t("errors.requestFailed"),
      });
    } finally {
      setChecking(false);
    }
  };

  const onSubmit = async () => {
    const portNum = parsePort(port);
    if (portNum === null) {
      setSendResult({ ok: false, steps: [], error: t("errors.port") });
      return;
    }

    setSending(true);
    setSendResult(null);
    try {
      const res = await testSmtp({
        host,
        port: portNum,
        security,
        username,
        password,
        from,
        to,
        subject,
        text,
        html: looksLikeHtml(text),
      });
      setSendResult(res);
    } catch (e) {
      setSendResult({
        ok: false,
        steps: [],
        error: e instanceof Error ? e.message : t("errors.requestFailed"),
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <CloudGate slug="smtp-tester">
      <div className="flex flex-col gap-3 sm:gap-4">
        <Panel title={t("server.title")}>
          <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {Object.keys(PRESETS).map((key) => (
              <Button
                key={key}
                type="button"
                variant={preset === key ? "primary" : "outline"}
                className="h-9 min-h-9 shrink-0 capitalize"
                onClick={() => applyPreset(key)}
              >
                {key === "custom" ? t("server.custom") : key}
              </Button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-ink-muted">
              {t("server.host")}
              <Input
                value={host}
                onChange={(e) => {
                  setHost(e.target.value);
                  setPreset("custom");
                  setAuthResult(null);
                }}
                className="font-mono"
                placeholder="smtp.example.com"
                autoComplete="off"
              />
            </label>
            <label className="space-y-1 text-sm text-ink-muted">
              {t("server.port")}
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={port}
                onChange={(e) => {
                  setPort(e.target.value.replace(/[^\d]/g, "").slice(0, 5));
                  setPreset("custom");
                  setAuthResult(null);
                }}
                className="font-mono"
                placeholder="587"
                autoComplete="off"
              />
            </label>
            <div className="space-y-1 text-sm text-ink-muted sm:col-span-2">
              <p>{t("server.security")}</p>
              <div className="grid grid-cols-3 gap-2 pt-1 sm:flex sm:flex-wrap">
                {(["starttls", "ssl", "none"] as const).map((s) => (
                  <Button
                    key={s}
                    type="button"
                    variant={security === s ? "primary" : "outline"}
                    className="h-9 min-h-9 w-full uppercase sm:w-auto"
                    onClick={() => onSecurityChange(s)}
                  >
                    {s === "none" ? t("server.securityNone") : s}
                  </Button>
                ))}
              </div>
            </div>
            <label className="space-y-1 text-sm text-ink-muted">
              {t("server.username")}
              <Input
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setAuthResult(null);
                }}
                className="font-mono"
                autoComplete="username"
              />
            </label>
            <label className="space-y-1 text-sm text-ink-muted">
              {t("server.password")}
              <Input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setAuthResult(null);
                }}
                className="font-mono"
                autoComplete="current-password"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              disabled={busy}
              onClick={() => void onCheckAuth()}
            >
              {checking ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("server.checking")}
                </>
              ) : (
                <>
                  <KeyRound className="size-4" />
                  {t("server.testCredentials")}
                </>
              )}
            </Button>
            <p className="text-xs leading-relaxed text-ink-faint sm:max-w-sm sm:text-right">
              {t("server.authNote")}
            </p>
          </div>

          {authResult ? (
            <div
              className={cn(
                "mt-3 flex gap-3 rounded-2xl border px-3.5 py-3 sm:px-4",
                authResult.ok
                  ? "border-success/30 bg-success-soft"
                  : "border-danger bg-danger-soft",
              )}
            >
              {authResult.ok ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
              ) : (
                <XCircle className="mt-0.5 size-5 shrink-0 text-danger-ink" />
              )}
              <div className="min-w-0 space-y-1">
                <p
                  className={cn(
                    "text-sm font-medium",
                    authResult.ok ? "text-success" : "text-danger-ink",
                  )}
                >
                  {authResult.ok
                    ? authResult.message || t("server.authOk")
                    : authResult.error || t("server.authFailed")}
                </p>
                {authResult.host ? (
                  <p className="break-all font-mono text-xs text-ink-muted">
                    {authResult.host}:{authResult.port} · {authResult.security}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </Panel>

        <Panel title={t("email.title")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-ink-muted">
              {t("email.from")}
              <Input
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="font-mono"
                inputMode="email"
                autoComplete="email"
              />
            </label>
            <label className="space-y-1 text-sm text-ink-muted">
              {t("email.to")}
              <Input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="font-mono"
                inputMode="email"
                autoComplete="email"
              />
            </label>
            <label className="space-y-1 text-sm text-ink-muted sm:col-span-2">
              {t("email.subject")}
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
            </label>
          </div>

          <div className="mt-3 space-y-2">
            <p className="text-sm text-ink-muted">{t("body.label")}</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-sunken p-1 lg:hidden">
              {(
                [
                  { id: "editor", icon: Code2 },
                  { id: "preview", icon: Eye },
                ] as const
              ).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMobilePane(id)}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-medium transition-colors",
                    mobilePane === id
                      ? "bg-success-soft text-success"
                      : "text-ink-faint hover:bg-raised hover:text-ink",
                  )}
                >
                  <Icon className="size-3.5" />
                  {t(`body.panes.${id}`)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
              <section
                className={cn(
                  "flex h-[20rem] flex-col overflow-hidden rounded-2xl border border-line bg-sunken sm:h-[22rem]",
                  mobilePane === "editor" ? "flex" : "hidden lg:flex",
                )}
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2.5">
                  <div className="flex items-center gap-2 text-ink-muted">
                    <Code2 className="size-4 text-success" />
                    <p className="text-sm font-medium">{t("body.editor")}</p>
                  </div>
                  <p className="text-[11px] text-ink-faint">
                    {looksLikeHtml(text) ? "HTML" : t("body.plainText")}
                  </p>
                </div>
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  spellCheck={false}
                  className="h-full min-h-0 flex-1 resize-none rounded-none border-0 bg-sunken px-3 py-3 font-mono text-xs leading-relaxed focus:border-transparent focus:ring-0"
                  placeholder={t("body.placeholder")}
                  aria-label={t("body.label")}
                />
              </section>

              <section
                className={cn(
                  "flex h-[20rem] flex-col overflow-hidden rounded-2xl border border-line bg-sunken sm:h-[22rem]",
                  mobilePane === "preview" ? "flex" : "hidden lg:flex",
                )}
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2.5">
                  <div className="flex items-center gap-2 text-ink-muted">
                    <Eye className="size-4 text-success" />
                    <p className="text-sm font-medium">{t("body.livePreview")}</p>
                  </div>
                  <p className="max-w-[55%] truncate text-[11px] text-ink-faint">
                    {subject || "—"}
                  </p>
                </div>
                <div className="min-h-0 flex-1 bg-raised p-3 sm:p-4">
                  <div className="mx-auto h-full max-w-[450px] overflow-hidden rounded-2xl border border-line bg-white shadow-md">
                    <iframe
                      title={t("body.previewFrame")}
                      sandbox=""
                      srcDoc={previewSrcDoc}
                      className="h-full w-full border-0 bg-white"
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="mt-4">
            <Button
              type="button"
              className="w-full sm:w-auto"
              disabled={busy}
              onClick={() => void onSubmit()}
            >
              {sending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("email.sending")}
                </>
              ) : (
                <>
                  <Send className="size-4" />
                  {t("email.send")}
                </>
              )}
            </Button>
          </div>
        </Panel>

        {sendResult ? (
          <Panel title={t("result.title")}>
            <div
              className={cn(
                "mb-3 flex gap-3 rounded-2xl border px-3.5 py-3",
                sendResult.ok
                  ? "border-success/30 bg-success-soft"
                  : "border-danger bg-danger-soft",
              )}
            >
              {sendResult.ok ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
              ) : (
                <XCircle className="mt-0.5 size-5 shrink-0 text-danger-ink" />
              )}
              <p
                className={cn(
                  "text-sm font-medium",
                  sendResult.ok ? "text-success" : "text-danger-ink",
                )}
              >
                {sendResult.ok ? t("result.ok") : sendResult.error || t("result.failed")}
              </p>
            </div>
            {sendResult.steps.length > 0 ? (
              <ul className="space-y-2">
                {sendResult.steps.map((s, i) => (
                  <li
                    key={`${s.step}-${i}`}
                    className="rounded-xl border border-line bg-sunken px-3 py-2 font-mono text-xs"
                  >
                    <span className={s.ok ? "text-success" : "text-danger-ink"}>
                      {s.ok ? t("result.stepOk") : t("result.stepFail")}
                    </span>{" "}
                    <span className="text-ink-muted">{s.step}</span>
                    <div className="mt-1 whitespace-pre-wrap break-all text-ink-muted">
                      {s.detail}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </Panel>
        ) : null}
      </div>
    </CloudGate>
  );
}
