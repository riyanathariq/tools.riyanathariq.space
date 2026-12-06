"use client";

/* Effects are copied unchanged from the old module, which resets state inside them on purpose. */
/* eslint-disable react-hooks/set-state-in-effect */

import { Check, ChevronDown, Loader2, X } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

import { NavLink, useToolHref } from "@/components/nav-link";
import { ClearButton, Panel } from "@/components/tool-workspace";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import {
  districtsUrl,
  filterByQuery,
  getAllRegencies,
  getDistricts,
  getProvinces,
  getRegencies,
  getSubdistricts,
  provincesUrl,
  regenciesUrl,
  subdistrictsUrl,
  type WilayahDistrict,
  type WilayahProvince,
  type WilayahRegency,
  type WilayahSubdistrict,
} from "@/lib/wilayah";
import { cn } from "@/lib/utils";
import { ErrorLine, ResultCard, rich } from "@/tools/indonesia/_shared";

type ComboItem = { id: number; value: string; hint?: string };

type MenuPos = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "bottom" | "top";
};

function SearchCombobox({
  label,
  items,
  value,
  onChange,
  locked,
  loading,
  placeholder,
  emptyHint,
  onOpen,
}: {
  label: string;
  items: ComboItem[];
  value: number | null;
  onChange: (id: number | null) => void;
  locked?: boolean;
  loading?: boolean;
  placeholder: string;
  emptyHint?: string;
  onOpen?: () => void;
}) {
  const t = useT("wilayah-explorer");
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [pos, setPos] = useState<MenuPos | null>(null);

  const selected = items.find((i) => i.id === value) ?? null;
  const filtered = useMemo(() => filterByQuery(items, query), [items, query]);

  const updatePos = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const viewportPad = 8;
    const spaceBelow = window.innerHeight - rect.bottom - viewportPad;
    const spaceAbove = rect.top - viewportPad;
    const preferBottom = spaceBelow >= 220 || spaceBelow >= spaceAbove;
    const available = preferBottom ? spaceBelow : spaceAbove;
    const maxHeight = Math.max(160, Math.min(320, available - gap));
    setPos({
      left: rect.left,
      width: rect.width,
      maxHeight,
      placement: preferBottom ? "bottom" : "top",
      top: preferBottom
        ? rect.bottom + gap
        : Math.max(viewportPad, rect.top - gap - maxHeight),
    });
  };

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    updatePos();
    const onWin = () => updatePos();
    window.addEventListener("resize", onWin);
    window.addEventListener("scroll", onWin, true);
    return () => {
      window.removeEventListener("resize", onWin);
      window.removeEventListener("scroll", onWin, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setHighlight(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setHighlight(0);
  }, [query]);

  const pick = (id: number) => {
    onChange(id);
    setOpen(false);
  };

  const clear = () => {
    if (locked) return;
    onChange(null);
    setQuery("");
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, Math.max(filtered.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[highlight];
      if (item) pick(item.id);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const menu =
    open && !locked && pos
      ? createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: pos.width,
              maxHeight: pos.maxHeight,
              zIndex: 80,
            }}
            className="flex flex-col overflow-hidden rounded-xl border border-line bg-sunken shadow-pop"
          >
            <div className="shrink-0 border-b border-line p-2">
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKey}
                placeholder={t("combo.search", { label: label.toLowerCase() })}
                className="h-9 font-sans"
                aria-controls={listId}
                aria-autocomplete="list"
                role="combobox"
                aria-expanded
              />
            </div>
            <ul
              id={listId}
              role="listbox"
              className="min-h-0 flex-1 overflow-auto py-1"
              style={{ maxHeight: Math.max(80, pos.maxHeight - 52) }}
            >
              {loading ? (
                <li className="px-3 py-6 text-center text-sm text-ink-faint">{t("combo.loading")}</li>
              ) : filtered.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-ink-faint">
                  {items.length === 0 ? emptyHint ?? t("combo.noOptions") : t("combo.noMatches")}
                </li>
              ) : (
                filtered.map((item, idx) => {
                  const active = item.id === value;
                  const hi = idx === highlight;
                  return (
                    <li key={item.id} role="option" aria-selected={active}>
                      <button
                        type="button"
                        className={cn(
                          "flex w-full items-center gap-2 px-3 py-2 text-left text-sm",
                          hi ? "bg-sunken" : "hover:bg-raised",
                          active && "text-success",
                        )}
                        onMouseEnter={() => setHighlight(idx)}
                        onClick={() => pick(item.id)}
                      >
                        <span className="min-w-0 flex-1 truncate text-ink">
                          {item.value}
                          {item.hint ? (
                            <span className="ml-1 text-ink-faint">{item.hint}</span>
                          ) : null}
                        </span>
                        <span className="font-mono text-xs text-ink-faint">{item.id}</span>
                        {active ? <Check className="size-3.5 text-success" /> : null}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
            <div className="shrink-0 border-t border-line px-3 py-1.5 text-[11px] text-ink-faint">
              {filtered.length}
              {query ? ` / ${items.length}` : ""} · ↑↓ Enter Esc
              {pos.placement === "top" ? ` · ${t("combo.opensUp")}` : ""}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={rootRef} className="relative block space-y-1.5">
      <span className="flex items-center gap-2 text-xs font-medium tracking-wide text-ink-faint uppercase">
        {label}
        {locked ? (
          <span className="rounded bg-sunken px-1.5 py-0.5 text-[10px] tracking-normal text-ink-muted normal-case">
            {t("combo.locked")}
          </span>
        ) : null}
        {loading ? <Loader2 className="size-3.5 animate-spin text-ink-muted" /> : null}
      </span>

      <button
        ref={triggerRef}
        type="button"
        disabled={loading && items.length === 0}
        onClick={() => {
          if (locked) return;
          setOpen((o) => {
            const next = !o;
            if (next) onOpen?.();
            return next;
          });
        }}
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-xl border border-line bg-sunken px-3 text-left text-sm transition-colors",
          locked
            ? "cursor-default border-line bg-raised text-ink-muted"
            : "hover:border-line",
          open && !locked && "border-success/40 ring-2 ring-ring/30",
        )}
      >
        <span className={cn("min-w-0 flex-1 truncate", selected ? "text-ink" : "text-ink-faint")}>
          {selected ? (
            <>
              {selected.value}{" "}
              <span className="font-mono text-ink-faint">({selected.id})</span>
            </>
          ) : (
            placeholder
          )}
        </span>
        {selected && !locked ? (
          <span
            role="button"
            tabIndex={-1}
            aria-label={t("combo.clear", { label })}
            className="rounded p-0.5 text-ink-faint hover:bg-sunken hover:text-ink"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setOpen(false);
              clear();
            }}
          >
            <X className="size-3.5" />
          </span>
        ) : null}
        <ChevronDown className={cn("size-4 shrink-0 text-ink-faint", open && "rotate-180")} />
      </button>
      {menu}
    </div>
  );
}

export default function WilayahExplorer() {
  const t = useT("wilayah-explorer");
  const toolHref = useToolHref();
  const [provinces, setProvinces] = useState<WilayahProvince[]>([]);
  const [regencies, setRegencies] = useState<WilayahRegency[]>([]);
  const [districts, setDistricts] = useState<WilayahDistrict[]>([]);
  const [villages, setVillages] = useState<WilayahSubdistrict[]>([]);

  const [provId, setProvId] = useState<number | null>(null);
  const [regId, setRegId] = useState<number | null>(null);
  const [distId, setDistId] = useState<number | null>(null);
  const [vilId, setVilId] = useState<number | null>(null);

  const [lockProv, setLockProv] = useState(false);
  const [lockReg, setLockReg] = useState(false);
  const [lockDist, setLockDist] = useState(false);

  const [loadingProv, setLoadingProv] = useState(true);
  const [loadingReg, setLoadingReg] = useState(false);
  const [loadingDist, setLoadingDist] = useState(false);
  const [loadingVil, setLoadingVil] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allRegsCache, setAllRegsCache] = useState<WilayahRegency[] | null>(null);

  const errProvinces = t("errors.provinces");
  const errRegencies = t("errors.regencies");
  const errDistricts = t("errors.districts");
  const errVillages = t("errors.villages");

  // Provinces only on boot (light).
  useEffect(() => {
    let cancelled = false;
    setLoadingProv(true);
    getProvinces()
      .then((prov) => {
        if (cancelled) return;
        setProvinces(prov.slice().sort((a, b) => a.value.localeCompare(b.value, "id")));
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : errProvinces);
      })
      .finally(() => setLoadingProv(false));
    return () => {
      cancelled = true;
    };
  }, [errProvinces]);

  // Regencies: scoped to province when set; otherwise use full cache for kab-first.
  useEffect(() => {
    let cancelled = false;

    if (provId == null) {
      if (allRegsCache) {
        setRegencies(allRegsCache);
        setLoadingReg(false);
        return;
      }
      // Keep empty until user opens Kab (ensureAllRegencies) or picks province.
      setRegencies([]);
      setLoadingReg(false);
      return;
    }

    setLoadingReg(true);
    getRegencies(provId)
      .then((data) => {
        if (!cancelled) {
          setRegencies(data.slice().sort((a, b) => a.value.localeCompare(b.value, "id")));
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : errRegencies);
      })
      .finally(() => setLoadingReg(false));

    return () => {
      cancelled = true;
    };
  }, [provId, allRegsCache, errRegencies]);

  useEffect(() => {
    let cancelled = false;

    if (provId == null || regId == null) {
      setDistricts([]);
      setLoadingDist(false);
      return;
    }

    setLoadingDist(true);
    getDistricts(provId, regId)
      .then((data) => {
        if (!cancelled) setDistricts(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : errDistricts);
      })
      .finally(() => setLoadingDist(false));

    return () => {
      cancelled = true;
    };
  }, [provId, regId, errDistricts]);

  useEffect(() => {
    let cancelled = false;

    if (provId == null || regId == null || distId == null) {
      setVillages([]);
      setLoadingVil(false);
      return;
    }

    setLoadingVil(true);
    getSubdistricts(provId, regId, distId)
      .then((data) => {
        if (!cancelled) setVillages(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : errVillages);
      })
      .finally(() => setLoadingVil(false));

    return () => {
      cancelled = true;
    };
  }, [provId, regId, distId, errVillages]);

  const ensureAllRegencies = async () => {
    if (allRegsCache || loadingReg) return;
    setLoadingReg(true);
    try {
      const all = await getAllRegencies();
      setAllRegsCache(all);
      if (provId == null) setRegencies(all);
    } catch (e) {
      setError(e instanceof Error ? e.message : errRegencies);
    } finally {
      setLoadingReg(false);
    }
  };

  const province = provinces.find((p) => p.id === provId);
  const regency =
    regencies.find((r) => r.id === regId) ??
    allRegsCache?.find((r) => r.id === regId);
  const district = districts.find((d) => d.id === distId);
  const village = villages.find((v) => v.id === vilId);

  const onProvince = (id: number | null) => {
    setLoadingDist(false);
    setLoadingVil(false);
    setProvId(id);
    setLockProv(false);
    setRegId(null);
    setDistId(null);
    setVilId(null);
    setDistricts([]);
    setVillages([]);
    setLockReg(false);
    setLockDist(false);
  };

  const onRegency = (id: number | null) => {
    setLoadingDist(false);
    setLoadingVil(false);
    if (id == null) {
      setRegId(null);
      setLockProv(false);
      setDistId(null);
      setVilId(null);
      setDistricts([]);
      setVillages([]);
      setLockReg(false);
      setLockDist(false);
      return;
    }
    const reg =
      regencies.find((r) => r.id === id) ??
      allRegsCache?.find((r) => r.id === id);
    if (!reg) return;
    setRegId(id);
    setProvId(reg.province_id);
    setLockProv(true);
    setDistId(null);
    setVilId(null);
    setDistricts([]);
    setVillages([]);
    setLockReg(false);
    setLockDist(false);
  };

  const onDistrict = (id: number | null) => {
    setLoadingVil(false);
    if (id == null) {
      setDistId(null);
      setVilId(null);
      setVillages([]);
      setLockReg(false);
      setLockDist(false);
      return;
    }
    const dist = districts.find((d) => d.id === id);
    if (!dist) return;
    setDistId(id);
    setProvId(dist.province_id);
    setRegId(dist.regency_id);
    setLockProv(true);
    setLockReg(true);
    setVilId(null);
    setVillages([]);
    setLockDist(false);
  };

  const onVillage = (id: number | null) => {
    if (id == null) {
      setVilId(null);
      setLockDist(false);
      return;
    }
    const vil = villages.find((v) => v.id === id);
    if (!vil) return;
    setVilId(id);
    setProvId(vil.province_id);
    setRegId(vil.regency_id);
    setDistId(vil.district_id);
    setLockProv(true);
    setLockReg(true);
    setLockDist(true);
  };

  const path = [
    province?.value,
    regency?.value,
    district?.value,
    village?.value,
  ].filter(Boolean) as string[];

  const kode =
    village?.id?.toString() ??
    district?.id?.toString() ??
    regency?.id?.toString() ??
    province?.id?.toString() ??
    "";

  const payload = village ?? district ?? regency ?? province ?? null;
  const apiUrl = village
    ? subdistrictsUrl(provId!, regId!, distId!)
    : district
      ? districtsUrl(provId!, regId!)
      : regency
        ? regenciesUrl(provId!)
        : province
          ? provincesUrl()
          : "";

  const clear = () => {
    setLoadingDist(false);
    setLoadingVil(false);
    setProvId(null);
    setRegId(null);
    setDistId(null);
    setVilId(null);
    setDistricts([]);
    setVillages([]);
    setLockProv(false);
    setLockReg(false);
    setLockDist(false);
    setError(null);
    if (allRegsCache) setRegencies(allRegsCache);
    else setRegencies([]);
  };

  const linkClass = "text-ink-muted underline decoration-line-strong underline-offset-2 hover:text-ink";

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t("cascade.title")}>
        <div className="space-y-3">
          <p className="text-xs text-ink-faint">
            {rich(t("cascade.intro"), {
              field: <code className="text-ink-muted">province_id</code>,
            })}
          </p>
          <SearchCombobox
            label={t("levels.province")}
            items={provinces}
            value={provId}
            onChange={onProvince}
            locked={lockProv}
            loading={loadingProv}
            placeholder={t("placeholders.province")}
          />
          <SearchCombobox
            label={t("levels.regency")}
            items={regencies}
            value={regId}
            onChange={onRegency}
            locked={lockReg}
            loading={loadingReg}
            placeholder={provId ? t("placeholders.regency") : t("placeholders.regencyAny")}
            emptyHint={provId ? t("empty.regency") : t("empty.regencyAll")}
            onOpen={provId == null ? () => void ensureAllRegencies() : undefined}
          />
          <SearchCombobox
            label={t("levels.district")}
            items={districts}
            value={distId}
            onChange={onDistrict}
            locked={lockDist}
            loading={loadingDist}
            placeholder={regId ? t("placeholders.district") : t("placeholders.pickRegency")}
            emptyHint={regId ? t("empty.district") : t("placeholders.pickRegency")}
          />
          <SearchCombobox
            label={t("levels.village")}
            items={villages.map((v) => ({
              id: v.id,
              value: v.value,
              hint: v.postal_code ? `· ${v.postal_code}` : undefined,
            }))}
            value={vilId}
            onChange={onVillage}
            loading={loadingVil}
            placeholder={distId ? t("placeholders.village") : t("placeholders.pickDistrict")}
            emptyHint={distId ? t("empty.village") : t("placeholders.pickDistrict")}
          />
          <div className="flex flex-wrap gap-2">
            <ClearButton onClick={clear} />
          </div>
          <ErrorLine message={error} />
          <p className="text-xs text-ink-faint">
            {rich(t("cascade.source"), {
              source: (
                <a
                  className={linkClass}
                  href="https://github.com/riyanathariq/wilayah-indonesia"
                  target="_blank"
                  rel="noreferrer"
                >
                  wilayah-indonesia
                </a>
              ),
              docs: (
                <NavLink className={linkClass} href={toolHref("wilayah-api")}>
                  {t("cascade.docsLink")}
                </NavLink>
              ),
            })}
          </p>
        </div>
      </Panel>
      <Panel title={t("selection.title")}>
        <ResultCard
          t={t}
          title={t("selection.current")}
          kode={kode}
          path={path}
          json={payload}
          apiUrl={apiUrl}
          postal={village?.postal_code}
        />
      </Panel>
    </div>
  );
}
