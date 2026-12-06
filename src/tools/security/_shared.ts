export type OutputFormat = "hex" | "base64";

export function hexFromBuffer(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBase64(hex: string): string {
  const bytes = hex.match(/.{1,2}/g)?.map((h) => parseInt(h, 16)) ?? [];
  return btoa(String.fromCharCode(...bytes));
}

export function formatDigest(hex: string, format: OutputFormat): string {
  return format === "hex" ? hex : hexToBase64(hex);
}
