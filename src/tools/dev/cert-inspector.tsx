"use client";

import forge from "node-forge";
import { useMemo, useState } from "react";

import { useHandoffText } from "@/components/kit";
import { ClearButton, Panel, SampleButton } from "@/components/tool-workspace";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";

const SAMPLE_CERT = `-----BEGIN CERTIFICATE-----
MIIBgzCCAS2gAwIBAgIBATANBgkqhkiG9w0BAQsFADAjMRQwEgYDVQQDEwtleGFt
cGxlLmNvbTELMAkGA1UEBhMCVVMwHhcNMjYwNzI4MDczMDAxWhcNMjcwNzI4MDcz
MDAxWjAjMRQwEgYDVQQDEwtleGFtcGxlLmNvbTELMAkGA1UEBhMCVVMwXDANBgkq
hkiG9w0BAQEFAANLADBIAkEAnI5RaZQcHygtTVs6xaUZVKTcNU+QArBqxutyPapU
8ZYvxALEbfbTCOYzzSQ6WIkq6YwCiBRQ2SebAWDG3KeA1QIDAQABo0wwSjAMBgNV
HRMEBTADAQH/MAsGA1UdDwQEAwIChDAtBgNVHREEJjAkggtleGFtcGxlLmNvbYIP
d3d3LmV4YW1wbGUuY29thwR/AAABMA0GCSqGSIb3DQEBCwUAA0EAYGhpGUZuYga1
B2mOtN4ZFgjms7bc8TWMaJPpEiuDxQI6gRXk01P98CPnINstLFcRVsk2H8TPQtle
z+Wx3G2H+A==
-----END CERTIFICATE-----`;

type CertInfo = {
  subject: string;
  issuer: string;
  serial: string;
  notBefore: string;
  notAfter: string;
  sans: string[];
  fingerprintSha256: string | null;
};

type CertField = { shortName?: string; name?: string; value: string };

function formatDn(attrs: CertField[]): string {
  return attrs.map((a) => `${a.shortName ?? a.name}=${a.value}`).join(", ");
}

function extractSans(cert: ReturnType<typeof forge.pki.certificateFromPem>): string[] {
  const alt = cert.getExtension("subjectAltName") as
    | { altNames?: { type: number; value: string; ip?: string }[] }
    | undefined;
  if (!alt?.altNames?.length) return [];
  return alt.altNames.map((n) => {
    if (n.type === 7 && n.ip) return `IP: ${n.ip}`;
    if (n.type === 2) return `DNS: ${n.value}`;
    return String(n.value ?? n.ip ?? "?");
  });
}

function sha256Fingerprint(cert: ReturnType<typeof forge.pki.certificateFromPem>): string {
  const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  const md = forge.md.sha256.create();
  md.update(der);
  return md
    .digest()
    .toHex()
    .toUpperCase()
    .match(/.{1,2}/g)
    ?.join(":")
    ?? md.digest().toHex();
}

function parseCertificate(pem: string, notPemMessage: string): CertInfo {
  const trimmed = pem.trim();
  if (!trimmed.includes("BEGIN CERTIFICATE")) {
    throw new Error(notPemMessage);
  }
  const cert = forge.pki.certificateFromPem(trimmed);
  return {
    subject: formatDn(cert.subject.attributes),
    issuer: formatDn(cert.issuer.attributes),
    serial: cert.serialNumber,
    notBefore: cert.validity.notBefore.toUTCString(),
    notAfter: cert.validity.notAfter.toUTCString(),
    sans: extractSans(cert),
    fingerprintSha256: sha256Fingerprint(cert),
  };
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-raised px-3 py-2">
      <p className="text-xs text-ink-faint">{label}</p>
      <p className="mt-0.5 break-all font-mono text-sm text-ink">{value || "—"}</p>
    </div>
  );
}

export default function CertInspectorTool() {
  const t = useT("cert-inspector");
  const [pem, setPem] = useState("");

  useHandoffText(["pem"], (text) => setPem(text));

  const { info, error } = useMemo(() => {
    if (!pem.trim()) return { info: null as CertInfo | null, error: null as string | null };
    try {
      return { info: parseCertificate(pem, t("errors.notPem")), error: null };
    } catch (e) {
      return { info: null, error: e instanceof Error ? e.message : t("errors.parseFailed") };
    }
  }, [pem, t]);

  return (
    <div className="flex min-h-[24rem] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <SampleButton label={t("sample")} onClick={() => setPem(SAMPLE_CERT)} />
        <ClearButton onClick={() => setPem("")} />
      </div>

      <Panel title={t("input")}>
        <Textarea
          value={pem}
          onChange={(e) => setPem(e.target.value)}
          placeholder={"-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----"}
          aria-label={t("input")}
          className="min-h-[10rem] font-mono text-xs"
        />
      </Panel>

      {error ? (
        <p className="rounded-xl border border-danger bg-danger-soft px-3 py-2 text-sm text-danger-ink">{error}</p>
      ) : null}

      {info ? (
        <Panel title={t("details")}>
          <div className="space-y-2">
            <InfoRow label={t("fields.subject")} value={info.subject} />
            <InfoRow label={t("fields.issuer")} value={info.issuer} />
            <InfoRow label={t("fields.serial")} value={info.serial} />
            <InfoRow label={t("fields.notBefore")} value={info.notBefore} />
            <InfoRow label={t("fields.notAfter")} value={info.notAfter} />
            {info.fingerprintSha256 ? (
              <InfoRow label={t("fields.fingerprint")} value={info.fingerprintSha256} />
            ) : null}
            <div className="rounded-xl border border-line bg-raised px-3 py-2">
              <p className="text-xs text-ink-faint">{t("fields.sans")}</p>
              {info.sans.length ? (
                <ul className="mt-1 space-y-1 font-mono text-sm text-ink">
                  {info.sans.map((san) => (
                    <li key={san}>{san}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-0.5 text-sm text-ink-faint">{t("noSans")}</p>
              )}
            </div>
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
