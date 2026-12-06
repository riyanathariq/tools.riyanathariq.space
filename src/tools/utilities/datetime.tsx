"use client";

import { useEffect, useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { CopyButton, Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLang, useT } from "@/i18n/client";
import {
  DATE_LOCALE,
  TIMEZONES,
  pad2,
  partsInZone,
  weekdayInZone,
  zonedWallTimeToUtc,
} from "@/tools/utilities/_shared";

function dayOfYear(date: Date, timeZone: string) {
  const p = partsInZone(date, timeZone);
  const start = zonedWallTimeToUtc({ year: p.year, month: 1, day: 1, hour: 0, minute: 0, second: 0 }, timeZone);
  const current = zonedWallTimeToUtc(
    { year: p.year, month: p.month, day: p.day, hour: 0, minute: 0, second: 0 },
    timeZone,
  );
  return Math.floor((current.getTime() - start.getTime()) / 86400000) + 1;
}

function isoWeek(date: Date, timeZone: string) {
  const p = partsInZone(date, timeZone);
  const utcDate = new Date(Date.UTC(p.year, p.month - 1, p.day));
  const dayNum = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

type CalendarFields = ReturnType<typeof partsInZone>;

function quarter(month: number) {
  return Math.floor((month - 1) / 3) + 1;
}

export default function DatetimeTool() {
  const t = useT("datetime");
  const lang = useLang();
  const browserTz =
    typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
  const defaultTz = TIMEZONES.includes("Asia/Jakarta")
    ? "Asia/Jakarta"
    : TIMEZONES.includes(browserTz)
      ? browserTz
      : "UTC";

  const [initial] = useState(() => {
    const n = Date.now();
    return { ms: n, cal: partsInZone(new Date(n), defaultTz) };
  });
  const [nowMs, setNowMs] = useState(initial.ms);
  const [ms, setMs] = useState(initial.ms);
  const [tz, setTz] = useState(defaultTz);
  const [cal, setCal] = useState<CalendarFields>(initial.cal);

  // Editing the Unix side (or the timezone) rewrites the calendar fields from the instant.
  const fromUnix = (nextMs: number, zone: string = tz) => {
    setMs(nextMs);
    setCal(partsInZone(new Date(nextMs), zone));
  };

  // Editing a calendar field keeps what was typed and moves the instant to match.
  const fromCalendar = (patch: Partial<CalendarFields>) => {
    const next = { ...cal, ...patch };
    setCal(next);
    const d = zonedWallTimeToUtc(next, tz);
    if (!Number.isNaN(d.getTime())) setMs(d.getTime());
  };

  // A 10-digit timestamp is seconds, a 13-digit one is milliseconds.
  useHandoffText(["timestamp"], (text) => {
    const raw = text.trim();
    const n = Number(raw);
    if (!raw || Number.isNaN(n)) return;
    fromUnix(raw.length >= 13 ? n : n * 1000);
  });

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const date = useMemo(() => new Date(ms), [ms]);
  const metaParts = useMemo(() => {
    const p = partsInZone(date, tz);
    return {
      weekday: weekdayInZone(date, tz, lang, "long"),
      dayOfYear: dayOfYear(date, tz),
      week: isoWeek(date, tz),
      quarter: quarter(p.month),
    };
  }, [date, tz, lang]);

  const formats = useMemo(() => {
    const iso = date.toISOString();
    const local = new Intl.DateTimeFormat(DATE_LOCALE[lang], {
      timeZone: tz,
      dateStyle: "full",
      timeStyle: "long",
    }).format(date);
    const rfc = date.toUTCString();
    const p = partsInZone(date, tz);
    const compact = `${p.year}${pad2(p.month)}${pad2(p.day)}T${pad2(p.hour)}${pad2(p.minute)}${pad2(p.second)}`;
    return [
      { id: "iso", label: "ISO-8601 (UTC)", value: iso },
      { id: "locale", label: t("formats.locale", { tz }), value: local },
      { id: "rfc", label: "RFC 7231 (UTC)", value: rfc },
      { id: "compact", label: t("formats.compact"), value: compact },
      { id: "seconds", label: t("unixSeconds"), value: String(Math.floor(ms / 1000)) },
      { id: "millis", label: t("unixMilliseconds"), value: String(ms) },
    ];
  }, [date, tz, ms, lang, t]);

  const setNow = () => {
    fromUnix(Date.now());
  };

  const field = (
    label: string,
    key: keyof CalendarFields,
    min?: number,
    max?: number,
  ) => (
    <label className="flex flex-col gap-1 text-xs text-ink-faint">
      {label}
      <Input
        type="number"
        value={cal[key]}
        min={min}
        max={max}
        onChange={(e) => fromCalendar({ [key]: Number(e.target.value) })}
        className="w-full"
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-4">
      <Panel title={t("now")}>
        <div className="flex flex-wrap gap-6 font-mono text-sm">
          <div>
            <p className="text-xs text-ink-faint">{t("unixSeconds")}</p>
            <div className="flex items-center gap-2">
              <p className="text-success">{Math.floor(nowMs / 1000)}</p>
              <CopyButton value={String(Math.floor(nowMs / 1000))} />
            </div>
          </div>
          <div>
            <p className="text-xs text-ink-faint">{t("unixMilliseconds")}</p>
            <div className="flex items-center gap-2">
              <p className="text-success">{nowMs}</p>
              <CopyButton value={String(nowMs)} />
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title={t("unixTimestamp")}>
          <div className="space-y-3">
            <label className="flex flex-col gap-1 text-xs text-ink-faint">
              {t("seconds")}
              <Input
                type="number"
                value={Math.floor(ms / 1000)}
                onChange={(e) => {
                  const sec = Number(e.target.value);
                  if (!Number.isNaN(sec)) fromUnix(sec * 1000 + (ms % 1000));
                }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-faint">
              {t("milliseconds")}
              <Input
                type="number"
                value={ms}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v)) fromUnix(v);
                }}
              />
            </label>
            <Button type="button" onClick={setNow}>
              {t("setNow")}
            </Button>
          </div>
        </Panel>

        <Panel title={t("calendar")}>
          <div className="mb-3">
            <label className="flex flex-col gap-1 text-xs text-ink-faint">
              {t("timezone")}
              <select
                value={tz}
                onChange={(e) => {
                  setTz(e.target.value);
                  fromUnix(ms, e.target.value);
                }}
                className="h-11 rounded-xl border border-line bg-sunken px-3 text-sm text-ink"
              >
                {[...new Set([browserTz, ...TIMEZONES])].map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {field(t("fields.year"), "year", 1970, 2100)}
            {field(t("fields.month"), "month", 1, 12)}
            {field(t("fields.day"), "day", 1, 31)}
            {field(t("fields.hour"), "hour", 0, 23)}
            {field(t("fields.minute"), "minute", 0, 59)}
            {field(t("fields.second"), "second", 0, 59)}
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            {t("summary", {
              weekday: metaParts.weekday,
              day: metaParts.dayOfYear,
              week: metaParts.week,
              quarter: metaParts.quarter,
            })}
          </p>
        </Panel>
      </div>

      <Panel title={t("formatted")}>
        <ul className="space-y-2">
          {formats.map((f) => (
            <li
              key={f.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-raised px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs text-ink-faint">{f.label}</p>
                <p className="truncate font-mono text-sm text-ink">{f.value}</p>
              </div>
              <CopyButton value={f.value} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
