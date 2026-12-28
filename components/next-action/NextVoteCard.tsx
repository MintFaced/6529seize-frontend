"use client";

import "@/i18n/namespaces/next-action";
import DropListItemContentMedia from "@/components/drops/view/item/content/media/DropListItemContentMedia";
import Button from "@/components/utils/button/Button";
import ButtonLink from "@/components/utils/button/ButtonLink";
import type { ExtendedDrop } from "@/helpers/waves/drop.helpers";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import {
  getDefaultQuickVoteAmount,
  getQuickVoteAbsoluteRemainingPower,
  getQuickVoteRatingRange,
} from "@/hooks/memesQuickVote.helpers";
import type { useMemesQuickVoteQueue } from "@/hooks/useMemesQuickVoteQueue";
import { formatInteger } from "@/i18n/format";
import { t } from "@/i18n/messages";
import clsx from "clsx";
import { useState } from "react";
import { getVoteAmounts } from "./nextAction.helpers";
import type { NextVoteAction } from "./nextAction.types";
import NextSheet from "./NextSheet";

export function getArtTitle(drop: ExtendedDrop): string | null {
  return (
    drop.title ??
    drop.metadata.find(({ data_key }) => data_key === "title")?.data_value ??
    null
  );
}

export default function NextVoteCard({
  action,
  vote,
  allArtHref,
  onVoted,
  onLater,
}: {
  readonly action: NextVoteAction;
  readonly vote: ReturnType<typeof useMemesQuickVoteQueue>;
  readonly allArtHref: string | null;
  readonly onVoted: (amount: number) => void;
  readonly onLater: (() => void) | null;
}) {
  const locale = useBrowserLocale();
  const { drop } = action;
  const range = getQuickVoteRatingRange(drop);
  const amounts = getVoteAmounts({
    recentAmounts: vote.recentAmounts,
    latestUsedAmount: vote.latestUsedAmount,
    defaultAmount: getDefaultQuickVoteAmount(range.maxRating),
    power: getQuickVoteAbsoluteRemainingPower(range),
  });
  const [chosen, setChosen] = useState<number | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const amount = chosen ?? amounts[0] ?? 1;
  const media = drop.parts.at(0)?.media.at(0);

  const run = async (request: () => Promise<boolean>, after?: () => void) => {
    setIsBusy(true);
    try {
      if (await request()) after?.();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <NextSheet
      title={getArtTitle(drop) ?? t(locale, "nextAction.vote.untitled")}
      detail={
        drop.author.handle &&
        t(locale, "nextAction.vote.by", { artist: drop.author.handle })
      }
    >
      <div className="tw-space-y-5">
        {media && (
          <div className="tw-h-[clamp(16rem,48vh,34rem)] tw-overflow-hidden tw-rounded-lg">
            <DropListItemContentMedia
              media_mime_type={media.mime_type}
              media_url={media.url}
              isCompetitionDrop
              loadStrategy="eager"
              videoAlign="center"
            />
          </div>
        )}
        {amounts.length > 1 && (
          <div
            role="group"
            aria-label={t(locale, "nextAction.vote.amounts")}
            className="tw-flex tw-flex-wrap tw-gap-2"
          >
            {amounts.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === amount}
                onClick={() => setChosen(option)}
                className={clsx(
                  "tw-min-h-11 tw-rounded-lg tw-border tw-border-solid tw-px-4 tw-text-sm tw-font-semibold tw-tabular-nums focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-primary-400",
                  option === amount
                    ? "tw-border-iron-50 tw-bg-iron-800 tw-text-iron-50"
                    : "tw-border-iron-700 tw-bg-transparent tw-text-iron-300 active:tw-bg-iron-900 desktop-hover:hover:tw-bg-iron-900"
                )}
              >
                {formatInteger(locale, option)}
              </button>
            ))}
          </div>
        )}
        {vote.submissionError && (
          <p role="alert" className="tw-m-0 tw-text-sm tw-text-error">
            {t(locale, "nextAction.vote.failed")}
          </p>
        )}
        <div className="tw-flex tw-flex-wrap tw-gap-3">
          <Button
            size="lg"
            loading={isBusy}
            onClick={() =>
              run(
                () => vote.submitVote(drop, amount),
                () => onVoted(amount)
              )
            }
          >
            {t(locale, "nextAction.vote.submit", {
              amount: formatInteger(locale, amount),
            })}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            disabled={isBusy}
            onClick={() => run(() => vote.skipDrop(drop))}
          >
            {t(locale, "nextAction.vote.skip")}
          </Button>
          {onLater && (
            <Button variant="secondary" size="lg" onClick={onLater}>
              {t(locale, "nextAction.later")}
            </Button>
          )}
          {allArtHref && (
            <ButtonLink variant="tertiary" size="lg" href={allArtHref}>
              {t(locale, "nextAction.vote.seeAll")}
            </ButtonLink>
          )}
        </div>
      </div>
    </NextSheet>
  );
}
