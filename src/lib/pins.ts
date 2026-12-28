/* What a student pinned to their home page. Kept in this browser only. */

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "notebot-pins";

export type Pin = {
  /** The page or file it opens; also what makes it unique. */
  href: string;
  label: string;
  /** Where it lives, e.g. "Marketing · Level 2". */
  detail: string;
  external: boolean;
  hue: number;
};

function read(): readonly Pin[] {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "[]"
    );
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let pins: readonly Pin[] = typeof window === "undefined" ? [] : read();
const listeners = new Set<() => void>();

function publish(next: readonly Pin[]) {
  pins = next;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  // Another tab may have pinned something.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) publish(read());
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const usePins = () => useSyncExternalStore(subscribe, () => pins, () => pins);

function save(next: readonly Pin[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked: the pin still works until the tab closes.
  }
  publish(next);
}

/** Newest first. Returns where the pin was, or -1 if this just added it. */
export function togglePin(pin: Pin): number {
  const index = pins.findIndex(({ href }) => href === pin.href);
  save(index < 0 ? [pin, ...pins] : pins.filter(({ href }) => href !== pin.href));
  return index;
}

/** Undo: back where it was. */
export function restorePin(pin: Pin, index: number) {
  if (pins.some(({ href }) => href === pin.href)) return;
  save([...pins.slice(0, index), pin, ...pins.slice(index)]);
}
