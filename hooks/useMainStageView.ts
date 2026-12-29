"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

const MAIN_STAGE_VIEW_PARAM = "show";
const CONTRIBUTIONS_VIEW = "contributions";

/**
 * Main Stage has two places: art, and works whose artist also promises an
 * Additional Action. The place is in the URL so a menu or a post can link to it.
 */
export function useMainStageView(enabled: boolean) {
  const searchParams = useSearchParams();
  const contributionsOnly =
    enabled && searchParams.get(MAIN_STAGE_VIEW_PARAM) === CONTRIBUTIONS_VIEW;
  const setContributionsOnly = useCallback((next: boolean) => {
    const url = new URL(globalThis.location.href);
    if (next) url.searchParams.set(MAIN_STAGE_VIEW_PARAM, CONTRIBUTIONS_VIEW);
    else url.searchParams.delete(MAIN_STAGE_VIEW_PARAM);
    globalThis.history.replaceState(null, "", url);
  }, []);
  return { contributionsOnly, setContributionsOnly };
}
