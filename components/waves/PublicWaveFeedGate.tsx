"use client";

import { type ReactNode, useCallback, useState } from "react";
import clsx from "clsx";

import { useMyStreamOptional } from "@/contexts/wave/MyStreamContext";
import { useContentTab } from "@/components/brain/ContentTabContext";
import { useHasHydrated } from "@/hooks/useHasHydrated";
import { MyStreamWaveTab } from "@/types/waves.types";
import { PublicWaveFeedReadyContext } from "./PublicWaveFeedReady";
import PublicWavePreview from "./PublicWavePreview";
import { closePublicWavePreview } from "./publicWavePreviewStore";
import styles from "./PublicWaveFeedGate.module.css";

export default function PublicWaveFeedGate({
  children,
  fallback,
  showWhenSlow = false,
  waveId,
  waveName,
}: {
  readonly children: ReactNode;
  readonly fallback: ReactNode;
  readonly showWhenSlow?: boolean;
  readonly waveId: string;
  readonly waveName?: string | undefined;
}) {
  const myStream = useMyStreamOptional();
  const { activeContentTab } = useContentTab();
  const hydrated = useHasHydrated();
  const [readiness, setReadiness] = useState<{
    waveId: string;
    token: symbol;
  } | null>(null);
  const activeWaveId = myStream?.activeWave.id ?? null;
  const markReady = useCallback(() => {
    if (activeWaveId !== waveId) return;
    closePublicWavePreview(waveId);
    const token = Symbol();
    setReadiness({ waveId, token });
    return () =>
      setReadiness((current) => (current?.token === token ? null : current));
  }, [activeWaveId, waveId]);
  const hasMismatchedActiveWave =
    hydrated && activeWaveId !== null && activeWaveId !== waveId;
  const showFallback =
    !hasMismatchedActiveWave &&
    readiness?.waveId !== waveId &&
    (!hydrated || activeContentTab === MyStreamWaveTab.CHAT);

  return (
    <PublicWaveFeedReadyContext value={markReady}>
      <div
        className={clsx(
          "tailwind-scope tw-relative tw-flex tw-min-h-0 tw-flex-1 tw-flex-col",
          showFallback && styles["previewGate"]
        )}
      >
        <div
          aria-hidden={showFallback}
          className="tw-flex tw-min-h-0 tw-flex-1 tw-flex-col"
          inert={showFallback ? true : undefined}
        >
          {children}
        </div>
        {showFallback ? (
          <PublicWavePreview
            showWhenSlow={showWhenSlow}
            waveId={waveId}
            waveName={waveName}
          >
            {fallback}
          </PublicWavePreview>
        ) : null}
      </div>
    </PublicWaveFeedReadyContext>
  );
}
