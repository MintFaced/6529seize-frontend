"use client";

import { useMyStreamOptional } from "@/contexts/wave/MyStreamContext";
import { useAuthenticatedContent } from "@/hooks/useAuthenticatedContent";
import useDeviceInfo from "@/hooks/useDeviceInfo";
import { usePathname, useSearchParams } from "next/navigation";
import { WAVES_ROUTE } from "./useNextPlaces";

/**
 * On the web, `/waves` without a wave is Next for anyone signed in. The native
 * app keeps its list there, and signed-out visitors keep the public page.
 */
export function useShowsNext(): boolean {
  const { isApp } = useDeviceInfo();
  const { contentState } = useAuthenticatedContent();
  const activeWaveId = useMyStreamOptional()?.activeWave.id ?? null;
  const pathname = usePathname();
  const view = useSearchParams().get("view");
  return (
    !isApp &&
    contentState === "ready" &&
    pathname === WAVES_ROUTE &&
    activeWaveId === null &&
    view === null
  );
}
