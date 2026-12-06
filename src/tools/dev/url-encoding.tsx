"use client";

import { CodecTool } from "@/tools/dev/_shared";

const encodeUrl = (s: string) => encodeURIComponent(s);
const decodeUrl = (s: string) => decodeURIComponent(s);

export default function UrlEncodingTool() {
  return (
    <CodecTool
      ns="url-encoding"
      sample="hello world?foo=bar&baz=qux"
      encode={encodeUrl}
      decode={decodeUrl}
      outputFilename="url-encoded.txt"
    />
  );
}
