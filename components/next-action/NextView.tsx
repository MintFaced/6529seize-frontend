"use client";

import "@/i18n/namespaces/next-action";
import { useAuth } from "@/components/auth/Auth";
import FirstVisitCard from "@/components/first-visit/FirstVisitCard";
import { useFirstVisitStep } from "@/components/first-visit/useFirstVisit";
import SpinnerLoader from "@/components/common/SpinnerLoader";
import { ReactQueryWrapperContext } from "@/components/react-query-wrapper/ReactQueryWrapper";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { useMarkWaveNotificationsRead } from "@/hooks/useMarkWaveNotificationsRead";
import { formatInteger } from "@/i18n/format";
import type { MessageLocale } from "@/i18n/locales";
import { t, type MessageKey } from "@/i18n/messages";
import { commonApiPostWithoutBodyAndResponse } from "@/services/api/common-api";
import clsx from "clsx";
import { useContext, useEffect, useRef, useState } from "react";
import { filterNextActions } from "./nextAction.helpers";
import type { NextAction, NextFilter } from "./nextAction.types";
import NextLookPicker from "./NextLookPicker";
import styles from "./NextLooks.module.css";
import NextPlacesMenu from "./NextPlacesMenu";
import NextPostCard from "./NextPostCard";
import NextReplyCard, { REPLY_TITLE_KEYS } from "./NextReplyCard";
import NextVoteCard, { getArtTitle } from "./NextVoteCard";
import NextWaveCard, { getWaveActionTitle } from "./NextWaveCard";
import { useNextActions } from "./useNextActions";
import { useNextLook } from "./useNextLook";
import { useNextPlaces } from "./useNextPlaces";

const FILTERS: readonly NextFilter[] = ["all", "reply", "vote", "post"];
const LISTED_ACTIONS = 6;

const WHY_KEYS: Record<NextAction["kind"], MessageKey> = {
  reply: "nextAction.reply.why",
  vote: "nextAction.vote.why",
  catchUp: "nextAction.catchUp.why",
  update: "nextAction.update.why",
  post: "nextAction.post.why",
};

function getRow(
  locale: MessageLocale,
  action: NextAction
): { readonly title: string; readonly detail: string } {
  switch (action.kind) {
    case "reply":
      return {
        title: t(locale, REPLY_TITLE_KEYS[action.reason], {
          handle:
            action.drop.author.handle ?? t(locale, "nextAction.reply.someone"),
        }),
        detail: t(locale, "nextAction.reply.where", {
          wave: action.drop.wave.name,
        }),
      };
    case "vote":
      return {
        title:
          getArtTitle(action.drop) ?? t(locale, "nextAction.vote.untitled"),
        detail: t(locale, "nextAction.vote.row"),
      };
    case "catchUp":
    case "update":
      return {
        title: getWaveActionTitle(locale, action),
        detail: t(
          locale,
          action.kind === "update"
            ? "nextAction.update.row"
            : "nextAction.catchUp.row"
        ),
      };
    case "post":
      return {
        title: t(locale, "nextAction.post.title"),
        detail: t(locale, "nextAction.post.row"),
      };
  }
}

/** One action at a time, already open, with the rest listed beside it. */
export default function NextView() {
  const locale = useBrowserLocale();
  const { setToast } = useAuth();
  const { invalidateNotifications } = useContext(ReactQueryWrapperContext);
  const markWaveRead = useMarkWaveNotificationsRead();
  const next = useNextActions();
  const [filter, setFilter] = useState<NextFilter>("all");
  const art = useNextPlaces().find(({ id }) => id === "art");
  const firstVisit = useFirstVisitStep();
  const { look } = useNextLook();
  const sheetRef = useRef<HTMLDivElement>(null);

  const visible = filterNextActions(next.actions, filter);
  const current =
    visible.find(({ id }) => id === next.opened) ?? visible.at(0) ?? null;
  const rest = visible.filter((action) => action !== current);
  const replyCount = filterNextActions(next.actions, "reply").length;
  const currentId = current?.id ?? null;
  // Only the one we chose needs a reason. "Nobody is waiting" has to be true.
  const showsWhy =
    current === next.actions[0] &&
    filter === "all" &&
    (current?.kind !== "post" || rest.length === 0);

  // Move focus with the action, so a keyboard or screen reader user lands on
  // the new one instead of a button that has gone.
  const previousId = useRef(currentId);
  useEffect(() => {
    const hadPrevious = previousId.current !== null;
    const changed = previousId.current !== currentId;
    previousId.current = currentId;
    if (!changed || !hadPrevious) return;
    const sheet = sheetRef.current;
    if (document.activeElement === document.body) {
      sheet?.focus({ preventScroll: true });
    }
    // On a phone the list sits below the sheet, so go back up to it.
    if (sheet && sheet.getBoundingClientRect().top < 0) {
      sheet.scrollIntoView({ block: "start" });
    }
  }, [currentId]);

  const finish = (id: string, message?: string) => {
    next.finish(id);
    next.open(null);
    if (message) setToast({ type: "success", message });
  };
  const readFailed = () =>
    setToast({
      type: "error",
      message: t(locale, "nextAction.markReadFailed"),
    });
  const markReplyRead = async (notificationId: number) => {
    try {
      await commonApiPostWithoutBodyAndResponse({
        endpoint: `notifications/${notificationId}/read`,
      });
      invalidateNotifications();
    } catch {
      readFailed();
    }
  };
  const finishWave = async (id: string, waveId: string) => {
    try {
      await markWaveRead(waveId);
      finish(id);
    } catch {
      readFailed();
    }
  };
  const later = (action: NextAction) =>
    rest.length > 0
      ? () => {
          next.postpone(action.id);
          next.open(null);
        }
      : null;

  const renderAction = (action: NextAction) => {
    switch (action.kind) {
      case "reply":
        return (
          <NextReplyCard
            key={action.id}
            action={action}
            onLater={later(action)}
            onSent={() => {
              finish(action.id, t(locale, "nextAction.reply.sent"));
              void markReplyRead(action.notificationId);
            }}
          />
        );
      case "vote":
        return (
          <NextVoteCard
            key={action.id}
            action={action}
            vote={next.vote}
            allArtHref={art?.href ?? null}
            onLater={later(action)}
            onVoted={(amount) =>
              finish(
                action.id,
                t(locale, "nextAction.vote.done", {
                  amount: formatInteger(locale, amount),
                })
              )
            }
          />
        );
      case "catchUp":
      case "update":
        return (
          <NextWaveCard
            key={action.id}
            action={action}
            onLater={later(action)}
            onDone={() => finishWave(action.id, action.wave.id)}
          />
        );
      case "post":
        return (
          <NextPostCard
            key={action.id}
            recentWaves={next.recentWaves}
            onSent={() => finish(action.id, t(locale, "nextAction.post.sent"))}
          />
        );
    }
  };

  return (
    <div
      data-look={look}
      className={clsx(
        "tailwind-scope tw-min-h-dvh tw-bg-black tw-text-iron-100",
        styles["looks"]
      )}
    >
      <div className="tw-mx-auto tw-grid tw-max-w-[88rem] tw-gap-8 tw-px-4 tw-py-6 lg:tw-grid-cols-[15rem_minmax(0,1fr)] lg:tw-grid-rows-[auto_1fr] lg:tw-px-8 lg:tw-py-10 xl:tw-grid-cols-[15rem_minmax(0,1fr)_17rem]">
        <aside className="tw-order-last lg:tw-order-none lg:tw-row-span-2">
          <NextPlacesMenu waiting={replyCount} />
          <NextLookPicker />
        </aside>
        <section className="tw-min-w-0">
          <div
            role="group"
            aria-label={t(locale, "nextAction.filter.label")}
            className="tw-mb-5 tw-flex tw-flex-wrap tw-gap-1"
          >
            {FILTERS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filter === option}
                onClick={() => {
                  setFilter(option);
                  next.open(null);
                }}
                className={clsx(
                  "tw-min-h-11 tw-rounded-lg tw-border-0 tw-px-3 tw-text-sm tw-font-semibold tw-tabular-nums focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-primary-400 sm:tw-px-4",
                  filter === option
                    ? "tw-bg-iron-800 tw-text-iron-50"
                    : "tw-bg-transparent tw-text-iron-300 active:tw-bg-iron-900 desktop-hover:hover:tw-bg-iron-900"
                )}
              >
                {t(locale, `nextAction.filter.${option}`, {
                  count: formatInteger(locale, replyCount),
                })}
              </button>
            ))}
          </div>
          {next.hasReplyError && (
            <p
              role="alert"
              className="tw-mb-4 tw-mt-0 tw-text-sm tw-text-error"
            >
              {t(locale, "nextAction.loadError")}
            </p>
          )}
          {next.isLoading ? (
            <div role="status" className="tw-py-16 tw-text-center">
              <SpinnerLoader />
              <span className="tw-sr-only">
                {t(locale, "nextAction.loading")}
              </span>
            </div>
          ) : (
            <div
              ref={sheetRef}
              tabIndex={-1}
              className="tw-scroll-mt-4 tw-outline-none"
            >
              {firstVisit !== "done" &&
                (firstVisit !== "new" || next.isNewcomer) && (
                  <div className="tw-mb-8">
                    <FirstVisitCard step={firstVisit} />
                  </div>
                )}
              {current ? (
                renderAction(current)
              ) : (
                <p className="tw-m-0 tw-py-10 tw-text-base tw-text-iron-300">
                  {t(locale, "nextAction.empty")}
                </p>
              )}
              {current && showsWhy && (
                <p className="tw-mb-0 tw-mt-4 tw-px-1 tw-text-sm tw-leading-6 tw-text-iron-400">
                  <strong className="tw-font-semibold tw-text-iron-200">
                    {t(locale, "nextAction.why")}
                  </strong>{" "}
                  {t(locale, WHY_KEYS[current.kind])}
                </p>
              )}
            </div>
          )}
        </section>
        {rest.length > 0 && !next.isLoading && (
          <section
            aria-labelledby="next-then"
            className="tw-min-w-0 lg:tw-col-start-2 xl:tw-col-start-3"
          >
            <h2
              id="next-then"
              className="tw-m-0 tw-mb-2 tw-px-3 tw-text-base tw-font-semibold tw-text-iron-50 xl:tw-pt-3"
            >
              {t(locale, "nextAction.then")}
            </h2>
            <ul className="tw-m-0 tw-list-none tw-space-y-1 tw-p-0">
              {rest.slice(0, LISTED_ACTIONS).map((action) => {
                const row = getRow(locale, action);
                return (
                  <li key={action.id}>
                    <button
                      type="button"
                      onClick={() => next.open(action.id)}
                      className="tw-flex tw-min-h-11 tw-w-full tw-flex-col tw-rounded-lg tw-border-0 tw-bg-transparent tw-px-3 tw-py-2 tw-text-left focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-primary-400 active:tw-bg-iron-900 desktop-hover:hover:tw-bg-iron-900"
                    >
                      <span className="tw-line-clamp-2 tw-text-sm tw-font-semibold tw-leading-5 tw-text-iron-100">
                        {row.title}
                      </span>
                      <span className="tw-line-clamp-1 tw-text-meta tw-leading-5 tw-text-iron-400">
                        {row.detail}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
