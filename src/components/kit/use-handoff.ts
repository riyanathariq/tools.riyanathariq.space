"use client";

import { useEffect, useRef } from "react";

import { takeHandoff } from "@/lib/handoff";
import type { InputKind } from "@/registry/types";

/**
 * For text tools: on mount, takes text handed over by the home drop zone or "Continue in" and
 * passes it to the tool's input setter. File tools get this through FileDrop instead.
 */
export function useHandoffText(kinds: InputKind[], apply: (text: string) => void): void {
  const latest = useRef({ kinds, apply });
  useEffect(() => {
    latest.current = { kinds, apply };
  });
  useEffect(() => {
    const item = takeHandoff(latest.current.kinds);
    if (item?.text !== undefined) latest.current.apply(item.text);
  }, []);
}
