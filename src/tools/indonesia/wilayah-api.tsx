"use client";

import { useState } from "react";

import { useToast } from "@/components/toast";
import { Panel } from "@/components/tool-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT, type Translate } from "@/i18n/client";
import {
  WILAYAH_BASE,
  districtsUrl,
  provincesUrl,
  regenciesUrl,
  subdistrictsUrl,
} from "@/lib/wilayah";
import { copyText } from "@/lib/utils";
import { rich } from "@/tools/indonesia/_shared";

const SAMPLE_PROVINCE = `[
  { "id": 32, "value": "Jawa Barat" }
]`;

const SAMPLE_REGENCY = `[
  {
    "id": 3201,
    "province_id": 32,
    "type": "Kabupaten",
    "value": "Bogor"
  }
]`;

const SAMPLE_DISTRICT = `[
  {
    "id": 320101,
    "province_id": 32,
    "regency_id": 3201,
    "value": "Cibinong"
  }
]`;

const SAMPLE_VILLAGE = `[
  {
    "id": 3201011007,
    "province_id": 32,
    "regency_id": 3201,
    "district_id": 320101,
    "value": "Pakansari",
    "postal_code": "16915"
  }
]`;

const curl = (url: string) => `curl -sS '${url}' | jq .`;
const fetchSnippet = (url: string) =>
  `const res = await fetch("${url}");\nconst data = await res.json();\nconsole.log(data);`;

function EndpointBlock({
  t,
  copy,
  title,
  url,
  sample,
}: {
  t: Translate;
  copy: (label: string, value: string) => Promise<void>;
  title: string;
  url: string;
  sample: string;
}) {
  return (
    <div className="space-y-2 rounded-2xl border border-line bg-raised p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink">{title}</p>
        <div className="flex flex-wrap gap-1">
          <Button type="button" variant="ghost" className="h-8 px-2 text-xs" onClick={() => void copy("URL", url)}>
            {t("endpoints.copyUrl")}
          </Button>
          <Button type="button" variant="ghost" className="h-8 px-2 text-xs" onClick={() => void copy("curl", curl(url))}>
            {t("endpoints.copyCurl")}
          </Button>
          <Button type="button" variant="ghost" className="h-8 px-2 text-xs" onClick={() => void copy("fetch", fetchSnippet(url))}>
            {t("endpoints.copyFetch")}
          </Button>
        </div>
      </div>
      <p className="break-all font-mono text-[11px] text-success">{url}</p>
      <pre className="overflow-auto rounded-xl border border-line bg-sunken p-3 text-xs text-ink-muted">{sample}</pre>
    </div>
  );
}

export default function WilayahApi() {
  const t = useT("wilayah-api");
  const { toast } = useToast();
  const [prov, setProv] = useState("32");
  const [kab, setKab] = useState("3201");
  const [kec, setKec] = useState("320101");

  const urls = {
    provinces: provincesUrl(),
    regencies: regenciesUrl(Number(prov) || 0),
    districts: districtsUrl(Number(prov) || 0, Number(kab) || 0),
    villages: subdistrictsUrl(Number(prov) || 0, Number(kab) || 0, Number(kec) || 0),
  };

  const copy = async (label: string, value: string) => {
    await copyText(value);
    toast(t("endpoints.copied", { label }));
  };

  const code = (value: string) => <code className="text-ink-muted">{value}</code>;

  return (
    <div className="space-y-4">
      <Panel title={t("contract.title")}>
        <div className="space-y-3 text-sm text-ink-muted">
          <p>
            {rich(t("contract.base"), {
              base: <code className="font-mono text-ink">{WILAYAH_BASE}</code>,
            })}
          </p>
          <ul className="list-inside list-disc space-y-1 text-ink-muted">
            <li>
              {rich(t("contract.cors"), { header: code("Access-Control-Allow-Origin: *") })}
            </li>
            <li>
              {rich(t("contract.source"), {
                repo: (
                  <a
                    className="text-ink underline decoration-line-strong underline-offset-2"
                    href="https://github.com/riyanathariq/wilayah-indonesia"
                    target="_blank"
                    rel="noreferrer"
                  >
                    riyanathariq/wilayah-indonesia
                  </a>
                ),
              })}
            </li>
            <li>
              {rich(t("contract.kodeLengths"), {
                p: code("2"),
                k: code("4"),
                c: code("6"),
                d: code("10"),
              })}
            </li>
          </ul>
        </div>
      </Panel>

      <Panel title={t("builder.title")}>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">province_id</span>
            <Input value={prov} onChange={(e) => setProv(e.target.value.replace(/\D/g, ""))} className="font-mono" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">regency_id</span>
            <Input value={kab} onChange={(e) => setKab(e.target.value.replace(/\D/g, ""))} className="font-mono" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-ink-faint uppercase">district_id</span>
            <Input value={kec} onChange={(e) => setKec(e.target.value.replace(/\D/g, ""))} className="font-mono" />
          </label>
        </div>
        <p className="mt-3 text-xs text-ink-faint">{t("builder.hint")}</p>
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2">
        <EndpointBlock t={t} copy={copy} title="GET provinces.json" url={urls.provinces} sample={SAMPLE_PROVINCE} />
        <EndpointBlock t={t} copy={copy} title="GET {prov}/regencies.json" url={urls.regencies} sample={SAMPLE_REGENCY} />
        <EndpointBlock t={t} copy={copy} title="GET {prov}/{kab}/district.json" url={urls.districts} sample={SAMPLE_DISTRICT} />
        <EndpointBlock
          t={t}
          copy={copy}
          title="GET {prov}/{kab}/{kec}/subdistrict.json"
          url={urls.villages}
          sample={SAMPLE_VILLAGE}
        />
      </div>

      <Panel title={t("pattern.title")}>
        <pre className="overflow-auto rounded-xl border border-line bg-sunken p-3 text-xs leading-relaxed text-ink-muted">{`// 1) Load provinces
const provinces = await fetch("${WILAYAH_BASE}/provinces.json").then(r => r.json());

// 2) On province pick → load kab/kota
const regencies = await fetch(\`${WILAYAH_BASE}/\${provinceId}/regencies.json\`).then(r => r.json());

// 3) On kab pick → parents already on item.province_id (lock UI)
// 4) Load kecamatan, then desa — each child carries parent ids
const villages = await fetch(
  \`${WILAYAH_BASE}/\${provinceId}/\${regencyId}/\${districtId}/subdistrict.json\`
).then(r => r.json());
// village.postal_code available when present`}</pre>
      </Panel>
    </div>
  );
}
