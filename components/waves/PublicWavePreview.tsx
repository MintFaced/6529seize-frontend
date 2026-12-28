"use client";

import clsx from "clsx";
import { type CSSProperties, type ReactNode, useState } from "react";

import { useHasHydrated } from "@/hooks/useHasHydrated";
import styles from "./PublicWavePreview.module.css";
import WaveChatLoading from "./WaveChatLoading";
import { getPublicWavePreviewDelay } from "./publicWavePreviewStore";

/**
 * The loader and the server's text, stacked. CSS picks one, so the choice is
 * made before JavaScript runs and does not wait for a busy main thread.
 */
export default function PublicWavePreview({
  children,
  showWhenSlow,
  waveId,
  waveName,
}: {
  readonly children: ReactNode;
  /** Show the text once the live chat has taken more than the delay. */
  readonly showWhenSlow: boolean;
  readonly waveId: string;
  readonly waveName?: string | undefined;
}) {
  const hydrated = useHasHydrated();
  // While hydrating, the server's element keeps the animation it started.
  const [delay] = useState(() =>
    hydrated ? getPublicWavePreviewDelay(waveId) : null
  );
  const style =
    delay === null
      ? undefined
      : ({ "--public-wave-preview-delay": `${delay}ms` } as CSSProperties);

  return (
    <div
      className={clsx(
        "tw-absolute tw-inset-0 tw-z-10 tw-overflow-y-auto tw-bg-iron-950",
        styles["preview"],
        showWhenSlow && styles["showWhenSlow"],
        hydrated && !showWhenSlow && styles["enhanced"]
      )}
      style={style}
    >
      <div className={styles["loading"]}>
        <WaveChatLoading waveName={waveName} />
      </div>
      <div className={styles["publicFeed"]}>{children}</div>
    </div>
  );
}
