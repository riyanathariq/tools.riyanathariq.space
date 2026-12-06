"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyButton, Panel } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const CHARSETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?",
};
const AMBIGUOUS = new Set(["0", "O", "1", "l", "I"]);

function stripAmbiguous(pool: string): string {
  return [...pool].filter((c) => !AMBIGUOUS.has(c)).join("");
}

type StrengthLevel = "weak" | "fair" | "good" | "strong";

function passwordStrength(
  password: string,
  opts: { useLower: boolean; useUpper: boolean; useDigits: boolean; useSymbols: boolean },
): { level: StrengthLevel; score: number; max: number } {
  let score = 0;
  const max = 100;
  if (password.length >= 8) score += 15;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 10;
  if (password.length >= 24) score += 10;
  if (opts.useLower && /[a-z]/.test(password)) score += 12;
  if (opts.useUpper && /[A-Z]/.test(password)) score += 12;
  if (opts.useDigits && /\d/.test(password)) score += 12;
  if (opts.useSymbols && /[^a-zA-Z0-9]/.test(password)) score += 14;
  const unique = new Set(password).size;
  if (unique >= password.length * 0.6) score += 10;

  let level: StrengthLevel = "weak";
  if (score >= 75) level = "strong";
  else if (score >= 55) level = "good";
  else if (score >= 35) level = "fair";

  return { level, score: Math.min(score, max), max };
}

const STRENGTH_COLORS: Record<StrengthLevel, string> = {
  weak: "bg-danger",
  fair: "bg-premium",
  good: "bg-accent",
  strong: "bg-accent",
};

type Options = {
  length: number;
  useLower: boolean;
  useUpper: boolean;
  useDigits: boolean;
  useSymbols: boolean;
  excludeAmbiguous: boolean;
};

const DEFAULT_OPTIONS: Options = {
  length: 20,
  useLower: true,
  useUpper: true,
  useDigits: true,
  useSymbols: true,
  excludeAmbiguous: false,
};

function makePassword(o: Options): string {
  let pool = "";
  if (o.useLower) pool += CHARSETS.lower;
  if (o.useUpper) pool += CHARSETS.upper;
  if (o.useDigits) pool += CHARSETS.digits;
  if (o.useSymbols) pool += CHARSETS.symbols;
  if (o.excludeAmbiguous) pool = stripAmbiguous(pool);
  if (!pool) return "";
  const arr = new Uint32Array(o.length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => pool[n % pool.length]).join("");
}

export default function PasswordGeneratorTool() {
  const t = useT("password-generator");
  const [options, setOptions] = useState<Options>(DEFAULT_OPTIONS);
  // Tools render on the client only, so a random first value causes no hydration mismatch.
  const [password, setPassword] = useState(() => makePassword(DEFAULT_OPTIONS));
  const { length, useLower, useUpper, useDigits, useSymbols, excludeAmbiguous } = options;

  // Every option change produces a fresh password, as does Regenerate.
  const update = (patch: Partial<Options>) => {
    const next = { ...options, ...patch };
    setOptions(next);
    setPassword(makePassword(next));
  };

  const generate = () => setPassword(makePassword(options));

  const strength = useMemo(
    () =>
      passwordStrength(password, {
        useLower,
        useUpper,
        useDigits,
        useSymbols,
      }),
    [password, useLower, useUpper, useDigits, useSymbols],
  );

  return (
    <div className="flex min-h-[20rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-raised p-3">
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("length")}
          <Input
            type="number"
            min={4}
            max={128}
            value={length}
            onChange={(e) =>
              update({ length: Math.min(128, Math.max(4, Number(e.target.value) || 4)) })
            }
            className="w-20"
          />
        </label>
        {(
          [
            ["lowercase", "useLower"],
            ["uppercase", "useUpper"],
            ["digits", "useDigits"],
            ["symbols", "useSymbols"],
          ] as const
        ).map(([key, option]) => (
          <label key={key} className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={options[option]}
              onChange={(e) => update({ [option]: e.target.checked })}
              className="accent-accent"
            />
            {t(`charsets.${key}`)}
          </label>
        ))}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={excludeAmbiguous}
            onChange={(e) => update({ excludeAmbiguous: e.target.checked })}
            className="accent-accent"
          />
          {t("excludeAmbiguous")}
        </label>
        <Button type="button" onClick={generate}>
          {t("regenerate")}
        </Button>
      </div>

      <Panel title={t("password")} actions={<CopyButton value={password} />}>
        <p className="break-all font-mono text-lg text-success">{password || "—"}</p>
        {password ? (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-faint">
              <span>{t("strength")}</span>
              <span className="capitalize text-ink-muted">{t(`levels.${strength.level}`)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sunken">
              <div
                className={cn("h-full rounded-full transition-all", STRENGTH_COLORS[strength.level])}
                style={{ width: `${(strength.score / strength.max) * 100}%` }}
              />
            </div>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
