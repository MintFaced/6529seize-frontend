"use client";

import "@/i18n/namespaces/about-collections";
import {
  faArrowRight,
  faChartLine,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import type { SupportedLocale } from "@/i18n/locales";
import { t, type MessageKey } from "@/i18n/messages";

import {
  ABOUT_DOCUMENTATION_PAGE_TITLE_CLASS_NAME,
  ABOUT_FEATURE_CONTENT_GUTTER_CLASS_NAME,
  ABOUT_LEAD_TEXT_CLASS_NAME,
} from "./AboutLayout";
import {
  SubscriptionGas,
  SubscriptionSteps,
  SubscriptionWeek,
} from "./AboutSubscriptionsFigures";
import AboutSubscriptionsProfileButton from "./AboutSubscriptionsProfileButton";
import {
  SubscriptionGoodToKnow,
  SubscriptionOdds,
} from "./AboutSubscriptionsReference";

type SubscriptionMessageKey = Extract<
  MessageKey,
  `about.subscriptions.${string}`
>;

const m = (locale: SupportedLocale, key: SubscriptionMessageKey) =>
  t(locale, key);

export default function AboutSubscriptions() {
  const locale = useBrowserLocale();

  // Two nested About columns each reserve a 0.75rem gutter per side.
  // Reclaim both on narrow screens and keep the inset relative to the viewport.
  return (
    <article className="tw-w-full tw-min-w-0 tw-pb-12 [overflow-wrap:anywhere] max-sm:-tw-mx-6 max-sm:tw-w-[calc(100%+3rem)] max-sm:tw-px-[2vw]">
      <SubscriptionHeader locale={locale} />
      <div
        className={`${ABOUT_FEATURE_CONTENT_GUTTER_CLASS_NAME} tw-max-w-5xl tw-space-y-12`}
      >
        <div className="tw-space-y-4">
          <SubscriptionSteps locale={locale} />
          <RefundNotice locale={locale} />
        </div>
        <SubscriptionWeek locale={locale} />
        <div className="tw-grid tw-gap-12 lg:tw-grid-cols-2">
          <SubscriptionGas locale={locale} />
          <SubscriptionOdds locale={locale} />
        </div>
        <SubscriptionGoodToKnow locale={locale} />
        <ReportLink locale={locale} />
      </div>
    </article>
  );
}

function RefundNotice({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <p className="tw-m-0 tw-flex tw-items-start tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-orange-500/20 tw-bg-orange-500/10 tw-p-4 tw-text-sm tw-leading-6 tw-text-orange-400/80">
      <FontAwesomeIcon
        aria-hidden="true"
        className="tw-mt-1 tw-shrink-0 tw-text-orange-400"
        icon={faTriangleExclamation}
      />
      <span>
        <strong className="tw-font-medium tw-text-orange-400">
          {m(locale, "about.subscriptions.brief.refund.lead")}
        </strong>{" "}
        {m(locale, "about.subscriptions.brief.refund.body")}
      </span>
    </p>
  );
}

function SubscriptionHeader({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <header
      className={`${ABOUT_FEATURE_CONTENT_GUTTER_CLASS_NAME} tw-pb-8 tw-pt-4 sm:tw-pt-8`}
    >
      <div className="tw-max-w-4xl">
        <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-3">
          <h1 className={ABOUT_DOCUMENTATION_PAGE_TITLE_CLASS_NAME}>
            {m(locale, "about.subscriptions.hero.title")}
          </h1>
          <div className="tw-flex tw-justify-start empty:tw-hidden">
            <AboutSubscriptionsProfileButton variant="white" />
          </div>
        </div>
        <p className={`${ABOUT_LEAD_TEXT_CLASS_NAME} tw-mb-0 tw-mt-4`}>
          {m(locale, "about.subscriptions.brief.lede")}
        </p>
      </div>
    </header>
  );
}

function ReportLink({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <Link
      className="tw-group/report -tw-ms-1 tw-inline-flex tw-max-w-full tw-flex-wrap tw-items-start tw-gap-2 tw-rounded-md tw-px-1 tw-py-1 tw-text-start tw-text-sm tw-leading-6 tw-text-iron-400 tw-no-underline tw-transition-colors hover:tw-text-iron-300 hover:tw-no-underline focus:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-[#00f0ff]/50 sm:tw-flex-nowrap sm:tw-items-center"
      href="/tools/subscriptions-report"
    >
      <FontAwesomeIcon
        aria-hidden="true"
        className="tw-mt-1 tw-shrink-0 tw-text-iron-600 tw-transition-colors group-hover/report:tw-text-[#00f0ff] sm:tw-mt-0"
        icon={faChartLine}
      />
      <span>
        {m(locale, "about.subscriptions.reference.reportLead")}{" "}
        <span className="tw-font-medium tw-text-iron-200 tw-transition-colors group-hover/report:tw-text-iron-50">
          {m(locale, "about.subscriptions.reference.reportLink")}
        </span>
      </span>
      <FontAwesomeIcon
        aria-hidden="true"
        className="tw-mt-1 tw-hidden tw-shrink-0 tw-text-[10px] tw-text-iron-600 tw-transition-all group-hover/report:tw-translate-x-1 group-hover/report:tw-text-iron-200 motion-reduce:tw-transform-none sm:tw-mt-0 sm:tw-block"
        icon={faArrowRight}
      />
    </Link>
  );
}
