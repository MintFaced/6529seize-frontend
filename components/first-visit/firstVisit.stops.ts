import type { FirstVisitStep } from "./useFirstVisit";

export type FirstVisitStop = Extract<
  FirstVisitStep,
  "people" | "art" | "updates"
>;

/** The three places to see, in order. Each is a place in the menu on Next. */
export const FIRST_VISIT_STOPS = [
  "people",
  "art",
  "updates",
] as const satisfies readonly FirstVisitStop[];

export const isFirstVisitStop = (
  step: FirstVisitStep
): step is FirstVisitStop => FIRST_VISIT_STOPS.some((stop) => stop === step);
