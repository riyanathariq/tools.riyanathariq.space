import type { InputKind } from "@/registry/types";

/**
 * "Continue in" and the home drop zone pass one result to the next tool through this slot.
 * It lives in memory only: files can be large and private, so nothing goes to storage, and a
 * reload (or a full-page navigation to an isolated route) empties it.
 */
export interface HandoffItem {
  kind: InputKind;
  name: string;
  /** Slug of the tool (or "home") the item came from. */
  from: string;
  blob?: Blob;
  text?: string;
}

let slot: HandoffItem | null = null;

export function setHandoff(item: HandoffItem): void {
  slot = item;
}

/** Takes the item when its kind is one the caller accepts; the slot is emptied either way it is taken. */
export function takeHandoff(accepts: readonly InputKind[]): HandoffItem | null {
  if (!slot || !accepts.includes(slot.kind)) return null;
  const item = slot;
  slot = null;
  return item;
}

export function peekHandoff(): HandoffItem | null {
  return slot;
}

export function clearHandoff(): void {
  slot = null;
}

/** File view of a handed-off blob, keeping its name for downloads. */
export function handoffFile(item: HandoffItem): File | null {
  if (!item.blob) return null;
  return item.blob instanceof File
    ? item.blob
    : new File([item.blob], item.name, { type: item.blob.type });
}
