"use client";

import { useEffect } from "react";
import { isDesktopApp } from "@/helpers/desktop-shell";
import { watchHomeIndicators } from "./watchHomeIndicators";
import { useNowMintingStatus } from "@/hooks/useNowMintingStatus";
import { useSeizeConnectContext } from "@/components/auth/SeizeConnectContext";
import HomeOrigin from "@/components/home/HomeOrigin";
import HomePathways from "@/components/home/pathways/HomePathways";
import HomePageTextSection from "@/components/home/HomePageTextSection";
import HomeNewcomerIntro from "@/components/home/newcomer/HomeNewcomerIntro";
import { HeroHeader } from "./hero";
import { LatestDropSection } from "./now-minting";
import { useHomepageTracking } from "./useHomepageTracking";
import { MemesMintingRootsProvider } from "@/contexts/MemesMintingRootsContext";

import type { HomeDropSelection } from "./now-minting/homeDropSelection";

interface HomePageContentProps {
  readonly initialDrop: HomeDropSelection | null;
}

export default function HomePageContent({ initialDrop }: HomePageContentProps) {
  return (
    <MemesMintingRootsProvider>
      <HomePageSections initialDrop={initialDrop} />
    </MemesMintingRootsProvider>
  );
}

function HomePageSections({ initialDrop }: HomePageContentProps) {
  const { connectionState, hasValidWalletAuth } = useSeizeConnectContext();
  const mintStatus = useNowMintingStatus();
  const { rootRef, onClickCapture } = useHomepageTracking(hasValidWalletAuth);
  const showNewcomerIntro =
    connectionState !== "initializing" &&
    connectionState !== "connecting" &&
    !hasValidWalletAuth;

  useEffect(() => {
    if (isDesktopApp() && rootRef.current) {
      return watchHomeIndicators(rootRef.current);
    }
    return undefined;
  }, [rootRef]);

  // Members come back for the mint, so it stays open for them.
  const latestDrop = (
    <LatestDropSection initialDrop={initialDrop} mintStatus={mintStatus} />
  );

  return (
    <div
      ref={rootRef}
      onClickCapture={onClickCapture}
      onAuxClickCapture={onClickCapture}
      className="tw-overflow-x-hidden tw-border-y-0 tw-border-l-0 tw-border-r tw-border-solid tw-border-iron-800"
    >
      <HeroHeader>{showNewcomerIntro && <HomeNewcomerIntro />}</HeroHeader>
      {hasValidWalletAuth && latestDrop}
      <HomePathways />
      <HomePageTextSection />
      {hasValidWalletAuth ? (
        <div aria-hidden="true" className="tw-h-14 md:tw-h-20" />
      ) : (
        <HomeOrigin>{latestDrop}</HomeOrigin>
      )}
    </div>
  );
}
