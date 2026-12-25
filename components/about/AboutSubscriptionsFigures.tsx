import "@/i18n/namespaces/about-collections";
import {
  faArrowRight,
  faArrowUp,
  faCheck,
  faGift,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { formatNumber, formatPercent } from "@/i18n/format";
import type { SupportedLocale } from "@/i18n/locales";
import { t, type MessageKey } from "@/i18n/messages";

import {
  ABOUT_COMPACT_HEADING_CLASS_NAME,
  ABOUT_FRAMED_ICON_CLASS_NAME,
  ABOUT_FRAMED_ICON_WRAPPER_CLASS_NAME,
  ABOUT_SUPPORTING_TEXT_CLASS_NAME,
} from "./AboutLayout";
import {
  SUBSCRIPTIONS_PANEL_CLASS,
  SUBSCRIPTIONS_SECTION_HEADING_CLASS,
} from "./aboutSubscriptionsStyles";

type BriefKey = Extract<MessageKey, `about.subscriptions.brief.${string}`>;

const CARD_PRICE_ETH = 0.06529;

const STEPS: readonly {
  readonly icon: IconDefinition;
  readonly titleKey: BriefKey;
  readonly bodyKey: BriefKey;
}[] = [
  {
    icon: faArrowUp,
    titleKey: "about.subscriptions.brief.topUp.title",
    bodyKey: "about.subscriptions.brief.topUp.body",
  },
  {
    icon: faCheck,
    titleKey: "about.subscriptions.brief.choose.title",
    bodyKey: "about.subscriptions.brief.choose.body",
  },
  {
    icon: faGift,
    titleKey: "about.subscriptions.brief.receive.title",
    bodyKey: "about.subscriptions.brief.receive.body",
  },
];

/** Top up, choose, receive: a subscription in three pictures. */
export function SubscriptionSteps({
  locale,
}: {
  readonly locale: SupportedLocale;
}) {
  return (
    <ol className="tw-m-0 tw-grid tw-list-none tw-gap-3 tw-p-0 md:tw-grid-cols-3 md:tw-gap-10">
      {STEPS.map((step, index) => (
        <li
          key={step.titleKey}
          className={`${SUBSCRIPTIONS_PANEL_CLASS} tw-relative tw-p-4 sm:tw-p-6`}
        >
          <span
            className={`${ABOUT_FRAMED_ICON_WRAPPER_CLASS_NAME} tw-border-primary-300/25 tw-bg-primary-300/10 tw-text-primary-300`}
          >
            <FontAwesomeIcon
              aria-hidden="true"
              className={ABOUT_FRAMED_ICON_CLASS_NAME}
              icon={step.icon}
            />
          </span>
          <h3 className={`${ABOUT_COMPACT_HEADING_CLASS_NAME} tw-mt-4`}>
            {t(locale, step.titleKey)}
          </h3>
          <p className={`${ABOUT_SUPPORTING_TEXT_CLASS_NAME} tw-mb-0 tw-mt-1`}>
            {t(locale, step.bodyKey, {
              cardPrice: formatNumber(locale, CARD_PRICE_ETH, {
                minimumFractionDigits: 5,
              }),
            })}
          </p>
          {index < STEPS.length - 1 && (
            <FontAwesomeIcon
              aria-hidden="true"
              icon={faArrowRight}
              className="tw-absolute -tw-end-7 tw-top-1/2 -tw-translate-y-1/2 tw-text-sm tw-text-iron-500 max-md:tw-hidden rtl:tw-rotate-180"
            />
          )}
        </li>
      ))}
    </ol>
  );
}

// A week of mints. Each card shows the day before, and closes to changes at
// 00:00 UTC as its mint day starts.
const WEEK: readonly {
  readonly dayKey: BriefKey;
  readonly kind: "see" | "mint" | "rest";
}[] = [
  { dayKey: "about.subscriptions.brief.week.sunday", kind: "see" },
  { dayKey: "about.subscriptions.brief.week.monday", kind: "mint" },
  { dayKey: "about.subscriptions.brief.week.tuesday", kind: "see" },
  { dayKey: "about.subscriptions.brief.week.wednesday", kind: "mint" },
  { dayKey: "about.subscriptions.brief.week.thursday", kind: "see" },
  { dayKey: "about.subscriptions.brief.week.friday", kind: "mint" },
  { dayKey: "about.subscriptions.brief.week.saturday", kind: "rest" },
];

const WEEK_CLASS = {
  see: "tw-bg-iron-800 tw-text-iron-200",
  mint: "tw-bg-primary-300 tw-text-iron-950",
  rest: "tw-bg-iron-900 tw-text-iron-500",
} as const;

export function SubscriptionWeek({
  locale,
}: {
  readonly locale: SupportedLocale;
}) {
  return (
    <section aria-labelledby="subscription-week-heading">
      <h2
        className={SUBSCRIPTIONS_SECTION_HEADING_CLASS}
        id="subscription-week-heading"
      >
        {t(locale, "about.subscriptions.brief.week.title")}
      </h2>
      <ol className="tw-m-0 tw-mt-4 tw-grid tw-list-none tw-grid-cols-7 tw-gap-1 tw-p-0 sm:tw-gap-2">
        {WEEK.map(({ dayKey, kind }) => (
          <li
            key={dayKey}
            className={`tw-flex tw-min-h-16 tw-min-w-0 tw-flex-col tw-items-center tw-justify-center tw-gap-0.5 tw-rounded-lg tw-px-0.5 tw-text-center ${WEEK_CLASS[kind]}`}
          >
            <span className="tw-text-xs tw-font-medium tw-leading-4">
              {t(locale, dayKey)}
            </span>
            {kind !== "rest" && (
              <span className="tw-text-xs tw-font-semibold tw-leading-4 sm:tw-text-sm sm:tw-leading-5">
                {t(
                  locale,
                  kind === "mint"
                    ? "about.subscriptions.brief.week.mint"
                    : "about.subscriptions.brief.week.see"
                )}
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="tw-mb-0 tw-mt-3 tw-text-sm tw-leading-6 tw-text-iron-300">
        {t(locale, "about.subscriptions.brief.week.deadline")}
      </p>
    </section>
  );
}

// The collector's gas as a share of minting one card yourself: a top-up is
// one ETH transfer, however many cards it pays for.
const GAS: readonly { readonly labelKey: BriefKey; readonly share: number }[] =
  [
    { labelKey: "about.subscriptions.brief.gas.yourself", share: 1 },
    { labelKey: "about.subscriptions.brief.gas.one", share: 0.2 },
    { labelKey: "about.subscriptions.brief.gas.ten", share: 0.02 },
  ];

export function SubscriptionGas({
  locale,
}: {
  readonly locale: SupportedLocale;
}) {
  return (
    <section aria-labelledby="subscription-gas-savings-heading">
      <h2
        className={SUBSCRIPTIONS_SECTION_HEADING_CLASS}
        id="subscription-gas-savings-heading"
      >
        {t(locale, "about.subscriptions.brief.gas.title")}
      </h2>
      <dl className="tw-m-0 tw-mt-4 tw-space-y-3">
        {GAS.map(({ labelKey, share }) => (
          <div key={labelKey}>
            <div className="tw-flex tw-justify-between tw-gap-4 tw-text-sm tw-leading-6">
              <dt className="tw-font-normal tw-text-iron-300">
                {t(locale, labelKey)}
              </dt>
              <dd className="tw-m-0 tw-font-semibold tw-tabular-nums tw-text-iron-50">
                {formatPercent(locale, share, 0)}
              </dd>
            </div>
            <div
              aria-hidden="true"
              className="tw-mt-1 tw-h-2 tw-overflow-hidden tw-rounded-full tw-bg-iron-800"
            >
              <div
                className="tw-h-full tw-rounded-full tw-bg-primary-300"
                style={{ width: `${share * 100}%` }}
              />
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
