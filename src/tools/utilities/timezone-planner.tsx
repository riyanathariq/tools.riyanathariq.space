"use client";

import { useMemo, useState } from "react";

import { Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/i18n/config";
import { useLang, useT } from "@/i18n/client";
import {
  DATE_LOCALE,
  TIMEZONES as TIMEZONE_OPTIONS,
  pad2,
  partsInZone,
  weekdayInZone,
  zonedWallTimeToUtc,
} from "@/tools/utilities/_shared";

const DEFAULT_ZONES = ["Asia/Jakarta", "UTC", "America/New_York"] as const;

function formatInZone(date: Date, timeZone: string, lang: Locale): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], {
    timeZone,
    dateStyle: "medium",
    timeStyle: "medium",
    hour12: false,
  }).format(date);
}

function offsetLabel(date: Date, timeZone: string): string {
  const parts = partsInZone(date, timeZone);
  const utcMs = zonedWallTimeToUtc(
    { year: parts.year, month: parts.month, day: parts.day, hour: 12, minute: 0, second: 0 },
    timeZone,
  ).getTime();
  const utcNoon = Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0);
  const offsetMin = Math.round((utcNoon - utcMs) / 60000);
  const sign = offsetMin >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMin);
  return `UTC${sign}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`;
}

export default function TimezonePlannerTool() {
  const t = useT("timezone-planner");
  const tc = useT();
  const lang = useLang();
  const browserTz =
    typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";

  const [baseZone, setBaseZone] = useState<string>("Asia/Jakarta");
  const [zones, setZones] = useState<string[]>([...DEFAULT_ZONES]);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [day, setDay] = useState(() => new Date().getDate());
  const [hour, setHour] = useState(() => new Date().getHours());
  const [minute, setMinute] = useState(() => new Date().getMinutes());

  const instant = useMemo(() => {
    return zonedWallTimeToUtc(
      { year, month, day, hour, minute, second: 0 },
      baseZone,
    );
  }, [year, month, day, hour, minute, baseZone]);

  const rows = useMemo(() => {
    return zones.map((tz) => ({
      tz,
      formatted: formatInZone(instant, tz, lang),
      offset: offsetLabel(instant, tz),
      weekday: weekdayInZone(instant, tz, lang, "short"),
    }));
  }, [instant, zones, lang]);

  const addZone = (tz: string) => {
    if (zones.includes(tz) || zones.length >= 4) return;
    setZones([...zones, tz]);
  };

  const removeZone = (tz: string) => {
    if (zones.length <= 2) return;
    setZones(zones.filter((z) => z !== tz));
  };

  const setNow = () => {
    const now = new Date();
    const p = partsInZone(now, baseZone);
    setYear(p.year);
    setMonth(p.month);
    setDay(p.day);
    setHour(p.hour);
    setMinute(p.minute);
  };

  const availableToAdd = TIMEZONE_OPTIONS.filter((z) => !zones.includes(z));

  return (
    <div className="flex flex-col gap-4">
      <Panel title={t("baseDatetime")}>
        <div className="mb-3 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-ink-faint">
            {t("baseTimezone")}
            <select
              value={baseZone}
              onChange={(e) => setBaseZone(e.target.value)}
              className="h-11 rounded-xl border border-line bg-sunken px-3 text-sm text-ink"
            >
              {[...new Set([browserTz, ...TIMEZONE_OPTIONS])].map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Button type="button" onClick={setNow}>
              {t("setNow")}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {(
            [
              ["year", year, setYear, 1970, 2100],
              ["month", month, setMonth, 1, 12],
              ["day", day, setDay, 1, 31],
              ["hour", hour, setHour, 0, 23],
              ["minute", minute, setMinute, 0, 59],
            ] as const
          ).map(([key, value, setter, min, max]) => (
            <label key={key} className="flex flex-col gap-1 text-xs text-ink-faint">
              {t(`fields.${key}`)}
              <Input
                type="number"
                min={min}
                max={max}
                value={value}
                onChange={(e) => setter(Number(e.target.value))}
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-faint">
          {t("interpreting", {
            time: `${pad2(hour)}:${pad2(minute)}`,
            date: `${year}-${pad2(month)}-${pad2(day)}`,
          })}{" "}
          <span className="font-mono text-ink-muted">{baseZone}</span>
        </p>
      </Panel>

      <Panel title={t("compared")}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {zones.length < 4 && availableToAdd.length ? (
            <select
              aria-label={t("addZone")}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) addZone(e.target.value);
                e.target.value = "";
              }}
              className="h-10 rounded-xl border border-line bg-sunken px-3 text-sm text-ink"
            >
              <option value="">{t("addZonePlaceholder")}</option>
              {availableToAdd.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          ) : null}
          <span className="text-xs text-ink-faint">{t("selected", { n: zones.length })}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-faint uppercase">
                <th className="px-3 py-2 font-medium">{t("columns.timezone")}</th>
                <th className="px-3 py-2 font-medium">{t("columns.localTime")}</th>
                <th className="px-3 py-2 font-medium">{t("columns.offset")}</th>
                <th className="px-3 py-2 font-medium">{t("columns.day")}</th>
                <th className="px-3 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.tz} className="border-b border-line">
                  <td className="px-3 py-2.5 font-mono text-ink">{row.tz}</td>
                  <td className="px-3 py-2.5 text-success">{row.formatted}</td>
                  <td className="px-3 py-2.5 font-mono text-ink-muted">{row.offset}</td>
                  <td className="px-3 py-2.5 text-ink-muted">{row.weekday}</td>
                  <td className="px-3 py-2.5">
                    {zones.length > 2 ? (
                      <Button type="button" variant="ghost" className="h-8 px-2 text-xs" onClick={() => removeZone(row.tz)}>
                        {tc("actions.remove")}
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
