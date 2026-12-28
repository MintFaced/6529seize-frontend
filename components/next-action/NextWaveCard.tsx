"use client";

import "@/i18n/namespaces/next-action";
import NotificationDrop from "@/components/brain/notifications/subcomponents/NotificationDrop";
import {
  getIsDirectMessage,
  useWaveNavigation,
} from "@/components/brain/notifications/utils/navigationUtils";
import SpinnerLoader from "@/components/common/SpinnerLoader";
import { QueryKey } from "@/components/react-query-wrapper/ReactQueryWrapper";
import { getDefaultQueryRetry } from "@/components/react-query-wrapper/utils/query-utils";
import Button from "@/components/utils/button/Button";
import ButtonLink from "@/components/utils/button/ButtonLink";
import { getWavePathRoute } from "@/helpers/navigation.helpers";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { selectCountKey } from "@/i18n/count-key";
import { formatInteger } from "@/i18n/format";
import type { MessageLocale } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import { fetchWaveDropsFeedV2 } from "@/services/api/wave-drops-v2-api";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { NextCatchUpAction, NextUpdateAction } from "./nextAction.types";
import NextComposer from "./NextComposer";
import NextSheet from "./NextSheet";

const CATCH_UP_POSTS = 5;
const noop = () => {};

export function getWaveActionTitle(
  locale: MessageLocale,
  { kind, wave }: NextCatchUpAction | NextUpdateAction
): string {
  if (kind === "update") return t(locale, "nextAction.update.title");
  const count = wave.metrics.your_unread_drops_count;
  return t(
    locale,
    selectCountKey(locale, count, {
      one: "nextAction.catchUp.titleOne",
      other: "nextAction.catchUp.titleOther",
    }),
    { count: formatInteger(locale, count), wave: wave.name }
  );
}

/** New posts in a wave: a founder update, or a place this person talks in. */
export default function NextWaveCard({
  action,
  onDone,
  onLater,
}: {
  readonly action: NextCatchUpAction | NextUpdateAction;
  readonly onDone: () => Promise<void>;
  readonly onLater: (() => void) | null;
}) {
  const locale = useBrowserLocale();
  const { kind, wave } = action;
  const isUpdate = kind === "update";
  const limit = isUpdate
    ? 1
    : Math.min(CATCH_UP_POSTS, wave.metrics.your_unread_drops_count);
  const { createReplyClickHandler, createQuoteClickHandler } =
    useWaveNavigation();
  const isDirectMessage = getIsDirectMessage(wave);
  const { data, isPending } = useQuery({
    queryKey: [
      QueryKey.DROPS,
      "next-action",
      wave.id,
      limit,
      wave.metrics.latest_drop_timestamp,
    ],
    queryFn: ({ signal }) =>
      fetchWaveDropsFeedV2({ waveId: wave.id, limit, signal }),
    ...getDefaultQueryRetry(),
  });
  const [isReplying, setIsReplying] = useState(!isUpdate);
  const [isBusy, setIsBusy] = useState(false);
  // The feed is newest first; people read oldest first.
  const drops = (data?.drops ?? [])
    .map((drop) => ({ ...drop, wave: data!.wave }))
    .reverse();
  const canChat = wave.chat.authenticated_user_eligible;
  const update = isUpdate ? drops[0] : undefined;

  const finish = async () => {
    setIsBusy(true);
    await onDone();
    setIsBusy(false);
  };

  return (
    <NextSheet title={getWaveActionTitle(locale, action)}>
      <div className="tw-space-y-5">
        {isPending && <SpinnerLoader />}
        {drops.map((drop) => (
          <NotificationDrop
            key={drop.id}
            drop={drop}
            activeDrop={null}
            onReply={noop}
            onReplyClick={createReplyClickHandler(wave.id, isDirectMessage)}
            onQuoteClick={createQuoteClickHandler(isDirectMessage)}
          />
        ))}
        {isReplying && (canChat || update) && (
          <NextComposer
            waveId={wave.id}
            replyTo={update}
            onSent={() => void onDone()}
            onCancelReply={() => setIsReplying(false)}
          />
        )}
        <div className="tw-flex tw-flex-wrap tw-gap-3">
          <Button
            variant={isUpdate ? "primary" : "secondary"}
            size="lg"
            loading={isBusy}
            onClick={finish}
          >
            {t(
              locale,
              isUpdate ? "nextAction.update.done" : "nextAction.catchUp.done"
            )}
          </Button>
          {update && !isReplying && (
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setIsReplying(true)}
            >
              {t(locale, "nextAction.update.reply")}
            </Button>
          )}
          {onLater && (
            <Button variant="secondary" size="lg" onClick={onLater}>
              {t(locale, "nextAction.later")}
            </Button>
          )}
          <ButtonLink
            variant="tertiary"
            size="lg"
            href={getWavePathRoute(wave.id)}
          >
            {t(locale, "nextAction.openConversation")}
          </ButtonLink>
        </div>
      </div>
    </NextSheet>
  );
}
