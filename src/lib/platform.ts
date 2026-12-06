import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Label for the search shortcut: ⌘K on Apple devices, Ctrl K elsewhere. */
export function useSearchShortcut(): string {
  return useSyncExternalStore(subscribe, () => (isApple() ? "⌘K" : "Ctrl K"), () => "⌘K");
}

/** Label for the paste shortcut: ⌘V on Apple devices, Ctrl+V elsewhere. */
export function usePasteShortcut(): string {
  return useSyncExternalStore(subscribe, () => (isApple() ? "⌘V" : "Ctrl+V"), () => "⌘V");
}
