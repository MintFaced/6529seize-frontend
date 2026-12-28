"use client";

import "@/i18n/namespaces/next-action";
import { useSeizeSettings } from "@/contexts/SeizeSettingsContext";
import { getWavePathRoute } from "@/helpers/navigation.helpers";
import type { MessageKey } from "@/i18n/messages";
import { useMemo } from "react";

export const NEXT_ROUTE = "/next";
/** Next on the web, where this menu replaced the list of waves. */
export const WAVES_ROUTE = "/waves";
export const EXPLORE_ROUTE = "/discover";

/** Waves the API's settings don't name. */
export const DIVE_BAR_WAVE_ID = "b38288e6-ca9d-45ce-8323-3dc5e094f04e";
export const TECH_FEEDBACK_WAVE_ID = "e933d8d6-0c78-4e8f-aa12-f67d8c11b4dc";
const MINISTRY_OF_VALIDATION_WAVE_ID = "3c1072f4-4f74-4657-8ad2-c7acf3c9c36d";

export type NextPlaceId =
  | "people"
  | "problems"
  | "updates"
  | "validators"
  | "art"
  | "contributions"
  | "explore";

export interface NextPlace {
  readonly id: NextPlaceId;
  readonly href: string;
  readonly labelKey: MessageKey;
  readonly detailKey: MessageKey | null;
}

/** The places in the menu, in an order that never changes. */
export function useNextPlaces(): readonly NextPlace[] {
  const { seizeSettings } = useSeizeSettings();
  const { announcements_wave_id: updates, memes_wave_id: mainStage } =
    seizeSettings;
  return useMemo(() => {
    const places: NextPlace[] = [
      {
        id: "people",
        href: getWavePathRoute(DIVE_BAR_WAVE_ID),
        labelKey: "nextAction.places.people",
        detailKey: "nextAction.places.peopleDetail",
      },
      {
        id: "problems",
        href: getWavePathRoute(TECH_FEEDBACK_WAVE_ID),
        labelKey: "nextAction.places.problems",
        detailKey: "nextAction.places.problemsDetail",
      },
    ];
    if (updates) {
      places.push({
        id: "updates",
        href: getWavePathRoute(updates),
        labelKey: "nextAction.places.updates",
        detailKey: "nextAction.places.updatesDetail",
      });
    }
    places.push({
      id: "validators",
      href: getWavePathRoute(MINISTRY_OF_VALIDATION_WAVE_ID),
      labelKey: "nextAction.places.validators",
      detailKey: "nextAction.places.validatorsDetail",
    });
    if (mainStage) {
      const leaderboard = `${getWavePathRoute(mainStage)}?tab=leaderboard`;
      places.push(
        {
          id: "art",
          href: leaderboard,
          labelKey: "nextAction.places.art",
          detailKey: "nextAction.places.voteDetail",
        },
        {
          id: "contributions",
          href: `${leaderboard}&show=contributions`,
          labelKey: "nextAction.places.contributions",
          detailKey: "nextAction.places.voteDetail",
        }
      );
    }
    places.push({
      id: "explore",
      href: EXPLORE_ROUTE,
      labelKey: "nextAction.places.explore",
      detailKey: null,
    });
    return places;
  }, [mainStage, updates]);
}
