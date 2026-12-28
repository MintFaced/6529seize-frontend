"use client";

import { Suspense, useContext, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { getWaveIdFromPathname } from "@/helpers/navigation.helpers";
import { isCompetitionPathname } from "@/helpers/competition.helpers";
import StreamRouteLoadingShell from "@/components/brain/my-stream/layout/StreamRouteLoadingShell";
import SingleWaveDropLoading from "@/components/waves/drop/SingleWaveDropLoading";
import PublicWaveFeed from "@/components/waves/PublicWaveFeed";
import { PublicWaveFeedReadyContext } from "@/components/waves/PublicWaveFeedReady";
import PublicWavePreview from "@/components/waves/PublicWavePreview";
import { getOpenPublicWavePreview } from "@/components/waves/publicWavePreviewStore";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { useHasHydrated } from "@/hooks/useHasHydrated";
import "@/i18n/namespaces/wave-thread";
import { t } from "@/i18n/messages";

interface WavesRouteLoadingProps {
  readonly showSidebar?: boolean;
}

function WavesRouteLoadingContent({
  showSidebar = false,
}: WavesRouteLoadingProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const locale = useBrowserLocale();
  const hydrated = useHasHydrated();
  // Inside the gate, the preview already covers this loader.
  const isCovered = useContext(PublicWaveFeedReadyContext) !== null;
  const canKeepPreview =
    hydrated && !isCovered && !searchParams.get("serialNo")?.trim();
  const waveId = isCompetitionPathname(pathname)
    ? null
    : getWaveIdFromPathname(pathname);
  // React can replace the server's page with this loader while the app starts.
  // Keep the messages that are already on screen.
  const [openPreview] = useState(() =>
    canKeepPreview ? getOpenPublicWavePreview(waveId) : null
  );
  if (searchParams.get("drop")?.trim()) return <SingleWaveDropLoading />;
  const wavePreview =
    openPreview?.waveId === waveId ? (
      <PublicWavePreview
        showWhenSlow
        waveId={openPreview.waveId}
        waveName={openPreview.waveName}
      >
        <PublicWaveFeed feed={openPreview} />
      </PublicWavePreview>
    ) : null;
  // The page layout already has the wave list and a fixed height here.
  if (wavePreview && !showSidebar) {
    return (
      <div className="tailwind-scope tw-relative tw-h-full tw-min-h-0 tw-w-full tw-flex-1">
        {wavePreview}
      </div>
    );
  }
  return (
    <StreamRouteLoadingShell
      ariaLabel={t(locale, "waves.loadingStatus")}
      variant={waveId ? "wave" : "waves"}
      showSidebar={showSidebar}
      wavePreview={wavePreview}
    />
  );
}

export default function WavesRouteLoading(props: WavesRouteLoadingProps) {
  return (
    <Suspense fallback={<SingleWaveDropLoading />}>
      <WavesRouteLoadingContent {...props} />
    </Suspense>
  );
}
