"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

/** `name` is a dictionary key under `units.`; `label` is a literal symbol that needs no translation. */
type UnitDef = { key: string; name?: string; label?: string; toBase: number; hintApprox?: boolean };

const TIME_UNITS: UnitDef[] = [
  { key: "ns", name: "time.nanoseconds", toBase: 1e-9 },
  { key: "us", name: "time.microseconds", toBase: 1e-6 },
  { key: "ms", name: "time.milliseconds", toBase: 1e-3 },
  { key: "s", name: "time.seconds", toBase: 1 },
  { key: "min", name: "time.minutes", toBase: 60 },
  { key: "h", name: "time.hours", toBase: 3600 },
  { key: "d", name: "time.days", toBase: 86400 },
  { key: "wk", name: "time.weeks", toBase: 604800 },
  { key: "mo", name: "time.months", toBase: 2629746, hintApprox: true },
  { key: "yr", name: "time.years", toBase: 31556952, hintApprox: true },
];

const DATA_UNITS: UnitDef[] = [
  { key: "b", name: "data.bits", toBase: 1 / 8 },
  { key: "B", name: "data.bytes", toBase: 1 },
  { key: "KB", name: "data.kilobytes", toBase: 1e3 },
  { key: "KiB", name: "data.kibibytes", toBase: 1024 },
  { key: "MB", name: "data.megabytes", toBase: 1e6 },
  { key: "MiB", name: "data.mebibytes", toBase: 1024 ** 2 },
  { key: "GB", name: "data.gigabytes", toBase: 1e9 },
  { key: "GiB", name: "data.gibibytes", toBase: 1024 ** 3 },
  { key: "TB", name: "data.terabytes", toBase: 1e12 },
  { key: "TiB", name: "data.tebibytes", toBase: 1024 ** 4 },
];

const RATE_UNITS: UnitDef[] = [
  { key: "bps", label: "bit/s", toBase: 1 },
  { key: "Kbps", label: "Kbit/s", toBase: 1e3 },
  { key: "Mbps", label: "Mbit/s", toBase: 1e6 },
  { key: "Gbps", label: "Gbit/s", toBase: 1e9 },
  { key: "Bps", label: "Byte/s", toBase: 8 },
  { key: "KBps", label: "KB/s", toBase: 8e3 },
  { key: "MBps", label: "MB/s", toBase: 8e6 },
  { key: "GBps", label: "GB/s", toBase: 8e9 },
];

const LENGTH_UNITS: UnitDef[] = [
  { key: "mm", name: "length.millimeters", toBase: 0.001 },
  { key: "cm", name: "length.centimeters", toBase: 0.01 },
  { key: "m", name: "length.meters", toBase: 1 },
  { key: "km", name: "length.kilometers", toBase: 1000 },
  { key: "in", name: "length.inches", toBase: 0.0254 },
  { key: "ft", name: "length.feet", toBase: 0.3048 },
  { key: "yd", name: "length.yards", toBase: 0.9144 },
  { key: "mi", name: "length.miles", toBase: 1609.344 },
];

const WEIGHT_UNITS: UnitDef[] = [
  { key: "mg", name: "weight.milligrams", toBase: 0.000001 },
  { key: "g", name: "weight.grams", toBase: 0.001 },
  { key: "kg", name: "weight.kilograms", toBase: 1 },
  { key: "t", name: "weight.metricTons", toBase: 1000 },
  { key: "oz", name: "weight.ounces", toBase: 0.028349523125 },
  { key: "lb", name: "weight.pounds", toBase: 0.45359237 },
];

type Category = "time" | "data" | "rate" | "length" | "weight" | "temp" | "base";

const CATEGORIES: Category[] = ["time", "data", "rate", "length", "weight", "temp", "base"];

const TEMP_NAMES = { C: "celsius", F: "fahrenheit", K: "kelvin" } as const;

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return "";
  if (Object.is(n, -0)) return "0";
  const abs = Math.abs(n);
  if (abs !== 0 && (abs < 1e-6 || abs >= 1e15)) return n.toExponential(6);
  return String(Number(n.toPrecision(12)));
}

function humanizeSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return `${d}d ${h}h ${m}m ${s}s`;
}

function toCelsius(v: number, unit: "C" | "F" | "K") {
  if (unit === "C") return v;
  if (unit === "F") return ((v - 32) * 5) / 9;
  return v - 273.15;
}

function fromCelsius(c: number, unit: "C" | "F" | "K") {
  if (unit === "C") return c;
  if (unit === "F") return (c * 9) / 5 + 32;
  return c + 273.15;
}

function LinkedUnitFields({
  units,
  baseValue,
  onBaseChange,
  hintFor,
}: {
  units: UnitDef[];
  baseValue: number;
  onBaseChange: (base: number) => void;
  hintFor?: (unitKey: string, value: number, base: number) => string | null;
}) {
  const t = useT("units-converter");
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {units.map((u) => {
        const display = active === u.key ? draft : formatNum(baseValue / u.toBase);
        const hint = hintFor?.(u.key, Number(display), baseValue) ?? null;
        const label = u.name ? t(`units.${u.name}`) : (u.label ?? u.key);
        return (
          <label
            key={u.key}
            className={`flex flex-col gap-1 rounded-xl border px-3 py-2 ${
              active === u.key ? "border-success/50 bg-raised" : "border-line bg-sunken"
            }`}
          >
            <span className="flex items-center justify-between gap-2 text-xs text-ink-faint">
              <span>
                {label}
                {u.hintApprox ? " *" : ""}
              </span>
              <span className="font-mono text-ink-faint">{u.key}</span>
            </span>
            <Input
              value={display}
              onFocus={() => {
                setActive(u.key);
                setDraft(formatNum(baseValue / u.toBase));
              }}
              onBlur={() => setActive(null)}
              onChange={(e) => {
                const raw = e.target.value;
                setDraft(raw);
                const n = Number(raw);
                if (!Number.isNaN(n)) onBaseChange(n * u.toBase);
              }}
              className="h-10"
            />
            {hint ? <span className="text-[11px] text-ink-faint">{hint}</span> : null}
          </label>
        );
      })}
    </div>
  );
}

export default function UnitsConverterTool() {
  const t = useT("units-converter");
  const [category, setCategory] = useState<Category>("time");
  const [base, setBase] = useState(1);

  const [bin, setBin] = useState("1");
  const [oct, setOct] = useState("1");
  const [dec, setDec] = useState("1");
  const [hex, setHex] = useState("1");
  const [baseError, setBaseError] = useState<string | null>(null);

  const syncFromDec = useCallback((n: bigint) => {
    setDec(n.toString(10));
    setBin(n.toString(2));
    setOct(n.toString(8));
    setHex(n.toString(16).toUpperCase());
    setBaseError(null);
  }, []);

  // Each tab starts from its own default value when you switch to it.
  const selectCategory = (next: Category) => {
    if (next === category) return;
    setCategory(next);
    if (next === "base") syncFromDec(BigInt(1));
    else if (next === "time") setBase(1);
    else if (next === "data") setBase(1024);
    else if (next === "rate") setBase(1_000_000);
    else if (next === "length") setBase(1);
    else if (next === "weight") setBase(1);
    else if (next === "temp") setBase(0);
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-raised p-3">
        {CATEGORIES.map((c) => (
          <Button
            key={c}
            type="button"
            variant={category === c ? "primary" : "outline"}
            onClick={() => selectCategory(c)}
          >
            {t(`categories.${c}`)}
          </Button>
        ))}
      </div>

      {category === "time" ? (
        <div className="space-y-3">
          <LinkedUnitFields
            units={TIME_UNITS}
            baseValue={base}
            onBaseChange={setBase}
            hintFor={(key, _v, b) =>
              key === "d" || key === "h" || key === "min" ? humanizeSeconds(b) : null
            }
          />
          <p className="text-xs text-ink-faint">{t("approxNote")}</p>
        </div>
      ) : null}

      {category === "data" ? (
        <LinkedUnitFields units={DATA_UNITS} baseValue={base} onBaseChange={setBase} />
      ) : null}

      {category === "rate" ? (
        <LinkedUnitFields units={RATE_UNITS} baseValue={base} onBaseChange={setBase} />
      ) : null}

      {category === "length" ? (
        <LinkedUnitFields units={LENGTH_UNITS} baseValue={base} onBaseChange={setBase} />
      ) : null}

      {category === "weight" ? (
        <LinkedUnitFields units={WEIGHT_UNITS} baseValue={base} onBaseChange={setBase} />
      ) : null}

      {category === "temp" ? (
        <div className="grid gap-2 sm:grid-cols-3">
          {(["C", "F", "K"] as const).map((u) => (
            <label
              key={u}
              className="flex flex-col gap-1 rounded-xl border border-line bg-sunken px-3 py-2"
            >
              <span className="text-xs text-ink-faint">{t(`units.temp.${TEMP_NAMES[u]}`)}</span>
              <Input
                value={formatNum(fromCelsius(base, u))}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (!Number.isNaN(n)) setBase(toCelsius(n, u));
                }}
              />
            </label>
          ))}
        </div>
      ) : null}

      {category === "base" ? (
        <div className="space-y-3">
          {baseError ? (
            <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">
              {baseError}
            </p>
          ) : null}
          {(
            [
              { id: "binary", value: bin, set: setBin, radix: 2 as const },
              { id: "octal", value: oct, set: setOct, radix: 8 as const },
              { id: "decimal", value: dec, set: setDec, radix: 10 as const },
              { id: "hexadecimal", value: hex, set: setHex, radix: 16 as const },
            ]
          ).map((row) => {
            const label = t(`radix.${row.id}`);
            return (
              <label
                key={row.id}
                className="flex flex-col gap-1 rounded-xl border border-line bg-sunken px-3 py-2"
              >
                <span className="text-xs text-ink-faint">{label}</span>
                <Input
                  value={row.value}
                  onChange={(e) => {
                    const raw = e.target.value.trim();
                    row.set(e.target.value);
                    if (!raw) return;
                    try {
                      let parsed: bigint;
                      if (row.radix === 10) parsed = BigInt(raw);
                      else if (row.radix === 16) parsed = BigInt(`0x${raw}`);
                      else if (row.radix === 8) parsed = BigInt(`0o${raw}`);
                      else parsed = BigInt(`0b${raw}`);
                      syncFromDec(parsed);
                    } catch {
                      setBaseError(t("radix.invalid", { label }));
                    }
                  }}
                  className="font-mono"
                />
              </label>
            );
          })}
        </div>
      ) : null}
    </>
  );
}
