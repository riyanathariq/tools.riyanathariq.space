"use client";

import bcrypt from "bcryptjs";
import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";

type HashTab = "generate" | "verify";

export default function PasswordHashTool() {
  const t = useT("password-hash");
  const [tab, setTab] = useState<HashTab>("generate");
  const [password, setPassword] = useState("");
  const [cost, setCost] = useState(10);
  const [hash, setHash] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyHash, setVerifyHash] = useState("");
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateHash = useCallback(async () => {
    if (!password) {
      setHash("");
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const rounds = Math.min(12, Math.max(4, cost));
      const result = await bcrypt.hash(password, rounds);
      setHash(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errors.hashFailed"));
      setHash("");
    } finally {
      setLoading(false);
    }
  }, [password, cost, t]);

  const verify = useCallback(async () => {
    if (!verifyPassword || !verifyHash.trim()) {
      setVerifyResult(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const ok = await bcrypt.compare(verifyPassword, verifyHash.trim());
      setVerifyResult(ok);
    } catch (e) {
      setVerifyResult(null);
      setError(e instanceof Error ? e.message : t("errors.verifyFailed"));
    } finally {
      setLoading(false);
    }
  }, [verifyPassword, verifyHash, t]);

  const costLabel = useMemo(() => Math.min(12, Math.max(4, cost)), [cost]);

  return (
    <div className="flex min-h-[20rem] flex-col gap-3">
      <p className="rounded-xl border border-premium/40 bg-premium-soft px-3 py-2 text-sm text-premium-ink">
        {t("localNote")}
      </p>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        {(["generate", "verify"] as const).map((k) => (
          <Button
            key={k}
            type="button"
            variant={tab === k ? "primary" : "outline"}
            onClick={() => setTab(k)}
            className="capitalize"
          >
            {t(`tabs.${k}`)}
          </Button>
        ))}
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("cost")}
          <Input
            type="number"
            min={4}
            max={12}
            value={cost}
            onChange={(e) => setCost(Math.min(12, Math.max(4, Number(e.target.value) || 10)))}
            className="w-16"
          />
          <span className="text-xs text-ink-faint">({costLabel})</span>
        </label>
      </div>

      {error ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
          {error}
        </p>
      ) : null}

      {tab === "generate" ? (
        <>
          <Panel title={t("password")}>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("passwordPlaceholder")}
              aria-label={t("password")}
            />
            <Button type="button" className="mt-3" onClick={generateHash} disabled={loading}>
              {loading ? t("hashing") : t("generate")}
            </Button>
          </Panel>
          <Panel
            title={t("hash")}
            actions={hash ? <CopyButton value={hash} /> : undefined}
          >
            <Textarea
              value={hash}
              readOnly
              placeholder={t("hashPlaceholder")}
              aria-label={t("hash")}
              className="min-h-[4rem] font-mono text-xs text-success"
            />
          </Panel>
        </>
      ) : (
        <>
          <Panel title={t("password")}>
            <Input
              type="password"
              value={verifyPassword}
              onChange={(e) => setVerifyPassword(e.target.value)}
              placeholder={t("verifyPlaceholder")}
              aria-label={t("password")}
            />
          </Panel>
          <Panel title={t("hash")}>
            <Textarea
              value={verifyHash}
              onChange={(e) => setVerifyHash(e.target.value)}
              placeholder="$2a$10$…"
              aria-label={t("hash")}
              className="min-h-[4rem] font-mono text-xs"
            />
            <Button type="button" className="mt-3" onClick={verify} disabled={loading}>
              {loading ? t("verifying") : t("verify")}
            </Button>
          </Panel>
          {verifyResult !== null ? (
            <p
              className={
                verifyResult
                  ? "rounded-xl border border-success/30 bg-success-soft px-3 py-2 text-sm text-success"
                  : "rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink"
              }
            >
              {verifyResult ? t("match") : t("noMatch")}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
