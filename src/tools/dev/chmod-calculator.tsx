"use client";

import { useState } from "react";

import { CopyButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

type ChmodBits = {
  owner: { r: boolean; w: boolean; x: boolean };
  group: { r: boolean; w: boolean; x: boolean };
  other: { r: boolean; w: boolean; x: boolean };
};

const DEFAULT_BITS: ChmodBits = {
  owner: { r: true, w: true, x: true },
  group: { r: true, w: false, x: true },
  other: { r: true, w: false, x: true },
};

function tripletToDigit(t: { r: boolean; w: boolean; x: boolean }): number {
  return (t.r ? 4 : 0) + (t.w ? 2 : 0) + (t.x ? 1 : 0);
}

function digitToTriplet(d: number): { r: boolean; w: boolean; x: boolean } {
  const n = Math.max(0, Math.min(7, d));
  return { r: (n & 4) !== 0, w: (n & 2) !== 0, x: (n & 1) !== 0 };
}

function bitsToOctal(bits: ChmodBits): string {
  return `${tripletToDigit(bits.owner)}${tripletToDigit(bits.group)}${tripletToDigit(bits.other)}`;
}

function bitsToSymbolic(bits: ChmodBits): string {
  const fmt = (t: { r: boolean; w: boolean; x: boolean }) =>
    `${t.r ? "r" : "-"}${t.w ? "w" : "-"}${t.x ? "x" : "-"}`;
  return `${fmt(bits.owner)}${fmt(bits.group)}${fmt(bits.other)}`;
}

function octalToBits(octal: string): ChmodBits | null {
  const cleaned = octal.replace(/^0o/i, "").trim();
  if (!/^[0-7]{3,4}$/.test(cleaned)) return null;
  const digits = cleaned.slice(-3);
  return {
    owner: digitToTriplet(Number(digits[0])),
    group: digitToTriplet(Number(digits[1])),
    other: digitToTriplet(Number(digits[2])),
  };
}

function BitCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-line bg-sunken px-3 py-2 text-sm text-ink-muted">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-accent"
      />
      {label}
    </label>
  );
}

export default function ChmodCalculatorTool() {
  const t = useT("chmod-calculator");
  const [bits, setBits] = useState<ChmodBits>(DEFAULT_BITS);
  const [octalInput, setOctalInput] = useState("755");
  const [octalError, setOctalError] = useState<string | null>(null);

  const octal = bitsToOctal(bits);
  const symbolic = bitsToSymbolic(bits);

  const setTriplet = (who: keyof ChmodBits, perm: "r" | "w" | "x", value: boolean) => {
    setBits((prev) => {
      const next = { ...prev, [who]: { ...prev[who], [perm]: value } };
      setOctalInput(bitsToOctal(next));
      return next;
    });
    setOctalError(null);
  };

  const applyOctal = (value: string) => {
    setOctalInput(value);
    const parsed = octalToBits(value);
    if (!parsed) {
      setOctalError(t("errors.octal"));
      return;
    }
    setBits(parsed);
    setOctalError(null);
  };

  return (
    <div className="flex min-h-[24rem] flex-col gap-3">
      <Panel title={t("symbolicPanel")}>
        {(["owner", "group", "other"] as const).map((who) => (
          <div key={who} className="mb-4 last:mb-0">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">{t(`who.${who}`)}</p>
            <div className="flex flex-wrap gap-2">
              {(["r", "w", "x"] as const).map((perm) => (
                <BitCheckbox
                  key={perm}
                  label={perm}
                  checked={bits[who][perm]}
                  onChange={(v) => setTriplet(who, perm, v)}
                />
              ))}
            </div>
          </div>
        ))}
      </Panel>
      <Panel title={t("octal")}>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={octalInput}
            onChange={(e) => applyOctal(e.target.value)}
            placeholder="755"
            aria-label={t("octal")}
            className="max-w-[8rem] font-mono text-lg"
            maxLength={4}
          />
          <SampleButton
            onClick={() => {
              setBits(DEFAULT_BITS);
              setOctalInput("755");
              setOctalError(null);
            }}
          />
        </div>
        {octalError ? <p className="mt-2 text-sm text-danger-ink">{octalError}</p> : null}
      </Panel>
      <Panel title={t("result")} actions={<CopyButton value={`${octal} (${symbolic})`} />}>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-sunken p-4">
            <dt className="text-xs uppercase tracking-wide text-ink-faint">{t("octal")}</dt>
            <dd className="mt-2 font-mono text-3xl font-semibold text-success">{octal}</dd>
          </div>
          <div className="rounded-xl border border-line bg-sunken p-4">
            <dt className="text-xs uppercase tracking-wide text-ink-faint">{t("symbolic")}</dt>
            <dd className="mt-2 font-mono text-3xl font-semibold text-success">{symbolic}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-ink-faint">
          {t("example")} <code className="text-ink-muted">chmod {octal} file.txt</code>
        </p>
      </Panel>
    </div>
  );
}
