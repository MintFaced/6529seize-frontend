"use client";

import { safeLocalStorage } from "@/helpers/safeLocalStorage";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "6529-first-visit";
const STORAGE_EVENT = "6529-first-visit-change";

/**
 * "new" is the welcome on Next. The three stops follow, "end" is back on Next,
 * and "done" never shows again on this browser.
 */
const STEPS = ["new", "people", "art", "updates", "end", "done"] as const;
export type FirstVisitStep = (typeof STEPS)[number];

/** Keeps the visit going when storage is blocked. */
let memoryStep: string | null = null;

const readStep = (): FirstVisitStep => {
  let stored = memoryStep;
  try {
    stored = safeLocalStorage.getItem(STORAGE_KEY) ?? memoryStep;
  } catch {
    // Blocked storage throws; the step in memory still works.
  }
  return STEPS.find((step) => step === stored) ?? "new";
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(STORAGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(STORAGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

export function setFirstVisitStep(step: FirstVisitStep): void {
  memoryStep = step;
  try {
    safeLocalStorage.setItem(STORAGE_KEY, step);
  } catch {
    // The visit then lasts until the page closes.
  }
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function useFirstVisitStep(): FirstVisitStep {
  return useSyncExternalStore(subscribe, readStep, () => "done");
}
