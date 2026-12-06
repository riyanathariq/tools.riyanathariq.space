"use client";

import ipaddr from "ipaddr.js";
import { useMemo, useState } from "react";

import { ClearButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

const CIDR_SAMPLE = "192.168.1.0/24";

type CidrInfo = {
  kind: "ipv4" | "ipv6";
  network: string;
  broadcast: string;
  netmask: string;
  firstUsable: string;
  lastUsable: string;
  hostCount: number;
  prefix: number;
};

function calcCidr(input: string, invalidMessage: string): CidrInfo {
  const trimmed = input.trim();
  if (!ipaddr.isValidCIDR(trimmed)) throw new Error(invalidMessage);

  const [, prefix] = ipaddr.parseCIDR(trimmed);

  if (ipaddr.IPv4.isValidCIDR(trimmed)) {
    const network = ipaddr.IPv4.networkAddressFromCIDR(trimmed);
    const broadcast = ipaddr.IPv4.broadcastAddressFromCIDR(trimmed);
    const netmask = ipaddr.IPv4.subnetMaskFromPrefixLength(prefix);
    const total = 2 ** (32 - prefix);
    let firstUsable = network.toString();
    let lastUsable = broadcast.toString();
    let hostCount = total;
    if (prefix <= 30) {
      const netOctets = [...network.octets];
      const bcastOctets = [...broadcast.octets];
      netOctets[3] = (netOctets[3]! + 1) & 0xff;
      bcastOctets[3] = (bcastOctets[3]! - 1) & 0xff;
      firstUsable = new ipaddr.IPv4(netOctets).toString();
      lastUsable = new ipaddr.IPv4(bcastOctets).toString();
      hostCount = total - 2;
    } else if (prefix === 31) {
      hostCount = 2;
    } else {
      hostCount = 1;
    }
    return {
      kind: "ipv4",
      network: network.toString(),
      broadcast: broadcast.toString(),
      netmask: netmask.toString(),
      firstUsable,
      lastUsable,
      hostCount,
      prefix,
    };
  }

  const network = ipaddr.IPv6.networkAddressFromCIDR(trimmed);
  const broadcast = ipaddr.IPv6.broadcastAddressFromCIDR(trimmed);
  const netmask = ipaddr.IPv6.subnetMaskFromPrefixLength(prefix);
  const hostBits = 128 - prefix;
  const hostCount = hostBits >= 63 ? Number.MAX_SAFE_INTEGER : 2 ** hostBits;

  return {
    kind: "ipv6",
    network: network.toRFC5952String(),
    broadcast: broadcast.toRFC5952String(),
    netmask: netmask.toRFC5952String(),
    firstUsable: network.toRFC5952String(),
    lastUsable: broadcast.toRFC5952String(),
    hostCount,
    prefix,
  };
}

export default function CidrCalculatorTool() {
  const t = useT("cidr-calculator");
  const [input, setInput] = useState(CIDR_SAMPLE);

  const { info, error } = useMemo(() => {
    if (!input.trim()) return { info: null as CidrInfo | null, error: null as string | null };
    try {
      return { info: calcCidr(input, t("errors.invalid")), error: null };
    } catch (e) {
      return {
        info: null,
        error: e instanceof Error ? e.message : t("errors.failed"),
      };
    }
  }, [input, t]);

  return (
    <div className="flex min-h-[24rem] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-raised p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="192.168.1.0/24"
          aria-label={t("input")}
          className="max-w-md flex-1 font-mono"
        />
        <SampleButton onClick={() => setInput(CIDR_SAMPLE)} />
        <ClearButton onClick={() => setInput("")} />
      </div>
      {error ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">{error}</p>
      ) : null}
      {info ? (
        <Panel title={t("details")}>
          <dl className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["family", info.kind.toUpperCase()],
                ["prefix", `/${info.prefix}`],
                ["network", info.network],
                ["broadcast", info.broadcast],
                ["netmask", info.netmask],
                ["firstUsable", info.firstUsable],
                ["lastUsable", info.lastUsable],
                [
                  "hostCount",
                  info.hostCount >= Number.MAX_SAFE_INTEGER ? t("veryLarge") : info.hostCount.toLocaleString(),
                ],
              ] as const
            ).map(([key, value]) => (
              <div key={key} className="rounded-xl border border-line bg-sunken p-3">
                <dt className="text-xs uppercase tracking-wide text-ink-faint">{t(`fields.${key}`)}</dt>
                <dd className="mt-1 break-all font-mono text-sm text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      ) : null}
    </div>
  );
}
