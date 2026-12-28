"use client";

import "@/i18n/namespaces/next-action";
import NotificationDrop from "@/components/brain/notifications/subcomponents/NotificationDrop";
import {
  getIsDirectMessage,
  useWaveNavigation,
} from "@/components/brain/notifications/utils/navigationUtils";
import Button from "@/components/utils/button/Button";
import ButtonLink from "@/components/utils/button/ButtonLink";
import { getWaveRoute } from "@/helpers/navigation.helpers";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t, type MessageKey } from "@/i18n/messages";
import type { NextReplyAction, NextReplyReason } from "./nextAction.types";
import NextComposer from "./NextComposer";
import NextSheet from "./NextSheet";

export const REPLY_TITLE_KEYS: Record<NextReplyReason, MessageKey> = {
  answered: "nextAction.reply.answered",
  mentioned: "nextAction.reply.mentioned",
  quoted: "nextAction.reply.quoted",
};

const noop = () => {};

export default function NextReplyCard({
  action,
  onSent,
  onLater,
}: {
  readonly action: NextReplyAction;
  readonly onSent: () => void;
  readonly onLater: (() => void) | null;
}) {
  const locale = useBrowserLocale();
  const { drop, reason } = action;
  const { createReplyClickHandler, createQuoteClickHandler } =
    useWaveNavigation();
  const isDirectMessage = getIsDirectMessage(drop.wave);
  return (
    <NextSheet
      title={t(locale, REPLY_TITLE_KEYS[reason], {
        handle: drop.author.handle ?? t(locale, "nextAction.reply.someone"),
      })}
    >
      <div className="tw-space-y-5">
        <NotificationDrop
          drop={drop}
          activeDrop={null}
          onReply={noop}
          onReplyClick={createReplyClickHandler(drop.wave.id, isDirectMessage)}
          onQuoteClick={createQuoteClickHandler(isDirectMessage)}
        />
        <NextComposer
          key={drop.id}
          waveId={drop.wave.id}
          replyTo={drop}
          onSent={onSent}
          onCancelReply={onLater}
        />
        <div className="tw-flex tw-flex-wrap tw-gap-3">
          {onLater && (
            <Button variant="secondary" size="lg" onClick={onLater}>
              {t(locale, "nextAction.later")}
            </Button>
          )}
          <ButtonLink
            variant="tertiary"
            size="lg"
            href={getWaveRoute({
              waveId: drop.wave.id,
              serialNo: drop.serial_no,
              isDirectMessage,
              isApp: false,
            })}
          >
            {t(locale, "nextAction.openConversation")}
          </ButtonLink>
        </div>
      </div>
    </NextSheet>
  );
}
