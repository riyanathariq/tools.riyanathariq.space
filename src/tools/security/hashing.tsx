"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { SampleButton, TextIO } from "@/components/tool-workspace";
import { useT } from "@/i18n/client";
import { formatDigest, hexFromBuffer, type OutputFormat } from "@/tools/security/_shared";

const HASH_SAMPLES = ["hello", "The quick brown fox jumps over the lazy dog"];

type HashAlg = "SHA-256" | "SHA-384" | "SHA-512" | "MD5";

async function shaHash(alg: "SHA-256" | "SHA-384" | "SHA-512", text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest(alg, data);
  return hexFromBuffer(hash);
}

function md5(input: string): string {
  function rotateLeft(x: number, n: number) {
    return (x << n) | (x >>> (32 - n));
  }
  function toWords(str: string) {
    const bytes = new TextEncoder().encode(str);
    const bitLen = bytes.length * 8;
    const words: number[] = [];
    for (let i = 0; i < bytes.length; i++) {
      words[i >> 2] |= bytes[i] << ((i % 4) * 8);
    }
    words[bitLen >> 5] |= 0x80 << bitLen % 32;
    words[(((bitLen + 64) >>> 9) << 4) + 14] = bitLen;
    return words;
  }
  function ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return (rotateLeft((a + ((b & c) | (~b & d)) + x + t) | 0, s) + b) | 0;
  }
  function gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return (rotateLeft((a + ((b & d) | (c & ~d)) + x + t) | 0, s) + b) | 0;
  }
  function hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return (rotateLeft((a + (b ^ c ^ d) + x + t) | 0, s) + b) | 0;
  }
  function ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return (rotateLeft((a + (c ^ (b | ~d)) + x + t) | 0, s) + b) | 0;
  }
  const x = toWords(input);
  let a = 0x67452301,
    b = 0xefcdab89,
    c = 0x98badcfe,
    d = 0x10325476;
  for (let i = 0; i < x.length; i += 16) {
    const oa = a,
      ob = b,
      oc = c,
      od = d;
    a = ff(a, b, c, d, x[i], 7, -680876936);
    d = ff(d, a, b, c, x[i + 1], 12, -389564586);
    c = ff(c, d, a, b, x[i + 2], 17, 606105819);
    b = ff(b, c, d, a, x[i + 3], 22, -1044525330);
    a = ff(a, b, c, d, x[i + 4], 7, -176418897);
    d = ff(d, a, b, c, x[i + 5], 12, 1200080426);
    c = ff(c, d, a, b, x[i + 6], 17, -1473231341);
    b = ff(b, c, d, a, x[i + 7], 22, -45705983);
    a = ff(a, b, c, d, x[i + 8], 7, 1770035416);
    d = ff(d, a, b, c, x[i + 9], 12, -1958414417);
    c = ff(c, d, a, b, x[i + 10], 17, -42063);
    b = ff(b, c, d, a, x[i + 11], 22, -1990404162);
    a = ff(a, b, c, d, x[i + 12], 7, 1804603682);
    d = ff(d, a, b, c, x[i + 13], 12, -40341101);
    c = ff(c, d, a, b, x[i + 14], 17, -1502002290);
    b = ff(b, c, d, a, x[i + 15], 22, 1236535329);
    a = gg(a, b, c, d, x[i + 1], 5, -165796510);
    d = gg(d, a, b, c, x[i + 6], 9, -1069501632);
    c = gg(c, d, a, b, x[i + 11], 14, 643717713);
    b = gg(b, c, d, a, x[i], 20, -373897302);
    a = gg(a, b, c, d, x[i + 5], 5, -701558691);
    d = gg(d, a, b, c, x[i + 10], 9, 38016083);
    c = gg(c, d, a, b, x[i + 15], 14, -660478335);
    b = gg(b, c, d, a, x[i + 4], 20, -405537848);
    a = gg(a, b, c, d, x[i + 9], 5, 568446438);
    d = gg(d, a, b, c, x[i + 14], 9, -1019803690);
    c = gg(c, d, a, b, x[i + 3], 14, -187363961);
    b = gg(b, c, d, a, x[i + 8], 20, 1163531501);
    a = gg(a, b, c, d, x[i + 13], 5, -1444681467);
    d = gg(d, a, b, c, x[i + 2], 9, -51403784);
    c = gg(c, d, a, b, x[i + 7], 14, 1735328473);
    b = gg(b, c, d, a, x[i + 12], 20, -1926607734);
    a = hh(a, b, c, d, x[i + 5], 4, -378558);
    d = hh(d, a, b, c, x[i + 8], 11, -2022574463);
    c = hh(c, d, a, b, x[i + 11], 16, 1839030562);
    b = hh(b, c, d, a, x[i + 14], 23, -35309556);
    a = hh(a, b, c, d, x[i + 1], 4, -1530992060);
    d = hh(d, a, b, c, x[i + 4], 11, 1272893353);
    c = hh(c, d, a, b, x[i + 7], 16, -155497632);
    b = hh(b, c, d, a, x[i + 10], 23, -1094730640);
    a = hh(a, b, c, d, x[i + 13], 4, 681279174);
    d = hh(d, a, b, c, x[i], 11, -358537222);
    c = hh(c, d, a, b, x[i + 3], 16, -722521979);
    b = hh(b, c, d, a, x[i + 6], 23, 76029189);
    a = hh(a, b, c, d, x[i + 9], 4, -640364487);
    d = hh(d, a, b, c, x[i + 12], 11, -421815835);
    c = hh(c, d, a, b, x[i + 15], 16, 530742520);
    b = hh(b, c, d, a, x[i + 2], 23, -995338651);
    a = ii(a, b, c, d, x[i], 6, -198630844);
    d = ii(d, a, b, c, x[i + 7], 10, 1126891415);
    c = ii(c, d, a, b, x[i + 14], 15, -1416354905);
    b = ii(b, c, d, a, x[i + 5], 21, -57434055);
    a = ii(a, b, c, d, x[i + 12], 6, 1700485571);
    d = ii(d, a, b, c, x[i + 3], 10, -1894986606);
    c = ii(c, d, a, b, x[i + 10], 15, -1051523);
    b = ii(b, c, d, a, x[i + 1], 21, -2054922799);
    a = ii(a, b, c, d, x[i + 8], 6, 1873313359);
    d = ii(d, a, b, c, x[i + 15], 10, -30611744);
    c = ii(c, d, a, b, x[i + 6], 15, -1560198380);
    b = ii(b, c, d, a, x[i + 13], 21, 1309151649);
    a = ii(a, b, c, d, x[i + 4], 6, -145523070);
    d = ii(d, a, b, c, x[i + 11], 10, -1120210379);
    c = ii(c, d, a, b, x[i + 2], 15, 718787259);
    b = ii(b, c, d, a, x[i + 9], 21, -343485551);
    a = (a + oa) | 0;
    b = (b + ob) | 0;
    c = (c + oc) | 0;
    d = (d + od) | 0;
  }
  return [a, b, c, d].map((n) => (n >>> 0).toString(16).padStart(8, "0")).join("");
}

export default function HashingTool() {
  const t = useT("hashing");
  const [input, setInput] = useState("");
  const [alg, setAlg] = useState<HashAlg>("SHA-256");
  const [format, setFormat] = useState<OutputFormat>("hex");
  const [rawHex, setRawHex] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!input) return;
    (async () => {
      try {
        const hex = alg === "MD5" ? md5(input) : await shaHash(alg, input);
        setRawHex(hex);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : t("errors.failed"));
        setRawHex("");
      }
    })();
  }, [input, alg, t]);

  // An empty input shows nothing; the last result stays in state until the next hash replaces it.
  const output = input && rawHex ? formatDigest(rawHex, format) : "";

  return (
    <TextIO
      input={input}
      output={output}
      onInputChange={setInput}
      onClear={() => setInput("")}
      outputFilename="hash.txt"
      error={input ? error : null}
      options={
        <div className="flex flex-wrap items-center gap-2">
          {(["SHA-256", "SHA-384", "SHA-512", "MD5"] as const).map((a) => (
            <Button
              key={a}
              type="button"
              variant={alg === a ? "primary" : "outline"}
              onClick={() => setAlg(a)}
            >
              {a === "MD5" ? t("md5Legacy") : a}
            </Button>
          ))}
          <span className="mx-1 h-5 w-px bg-sunken" />
          {(["hex", "base64"] as const).map((f) => (
            <Button
              key={f}
              type="button"
              variant={format === f ? "primary" : "outline"}
              onClick={() => setFormat(f)}
            >
              {f}
            </Button>
          ))}
          {HASH_SAMPLES.map((s) => (
            <SampleButton key={s} label={s.slice(0, 12) + (s.length > 12 ? "…" : "")} onClick={() => setInput(s)} />
          ))}
        </div>
      }
    />
  );
}
