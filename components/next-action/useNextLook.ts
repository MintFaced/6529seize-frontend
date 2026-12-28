"use client";

import { safeLocalStorage } from "@/helpers/safeLocalStorage";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "6529-next-look";
const STORAGE_EVENT = "6529-next-look-change";

export const NEXT_LOOKS = ["dark", "light", "paper"] as const;
export type NextLook = (typeof NEXT_LOOKS)[number];

/** Keeps the choice for this page when storage is blocked. */
let memoryLook: string | null = null;

const readLook = (): NextLook => {
  let stored = memoryLook;
  try {
    stored = safeLocalStorage.getItem(STORAGE_KEY) ?? memoryLook;
  } catch {
    // Blocked storage throws; the choice in memory still works.
  }
  return NEXT_LOOKS.find((look) => look === stored) ?? "dark";
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(STORAGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(STORAGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

const setLook = (look: NextLook) => {
  memoryLook = look;
  try {
    safeLocalStorage.setItem(STORAGE_KEY, look);
  } catch {
    // The choice then lasts until the page closes.
  }
  window.dispatchEvent(new Event(STORAGE_EVENT));
};

export function useNextLook() {
  const look = useSyncExternalStore(subscribe, readLook, () => "dark" as const);
  return { look, setLook };
}
