"use client";

import { useDropDetailMetadata } from "@/components/waves/drop/useDropDetailMetadata";
import { MemesSubmissionAdditionalInfoKey } from "@/components/waves/memes/submission/types/OperationalData";
import type { ExtendedDrop } from "@/helpers/waves/drop.helpers";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";

/**
 * The artist's plan on a proposed contribution's card. Leaderboard rows leave
 * the plan out, so each card on screen reads its own details once.
 */
export function LeaderboardActionPlan({
  drop,
}: {
  readonly drop: ExtendedDrop;
}) {
  const locale = useBrowserLocale();
  const { metadata, metadataState } = useDropDetailMetadata(drop);
  const plan = metadata
    ?.find(
      (item) =>
        item.data_key ===
        String(MemesSubmissionAdditionalInfoKey.ADDITIONAL_ACTION_PLAN)
    )
    ?.data_value.trim();
  let text = plan;
  if (!text) {
    text = t(
      locale,
      metadataState.status === "loading"
        ? "memes.additionalAction.loading"
        : metadataState.status === "error"
          ? "memes.additionalAction.loadError"
          : "memes.additionalAction.noPlan"
    );
  }
  return (
    <div className="tw-mb-3">
      <p
        data-testid="leaderboard-action-plan"
        className={`tw-m-0 tw-line-clamp-6 tw-break-words tw-text-sm tw-leading-relaxed ${
          plan ? "tw-text-iron-200" : "tw-text-iron-400"
        }`}
      >
        {text}
      </p>
      <p className="tw-m-0 tw-mt-2 tw-text-xs tw-leading-5 tw-text-iron-400">
        {t(locale, "memes.additionalAction.declaration")}
      </p>
    </div>
  );
}
