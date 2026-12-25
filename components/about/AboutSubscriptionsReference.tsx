import "@/i18n/namespaces/about-collections";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import type { SupportedLocale } from "@/i18n/locales";
import { t, type MessageKey } from "@/i18n/messages";

import { ABOUT_COMPACT_HEADING_CLASS_NAME } from "./AboutLayout";
import {
  SUBSCRIPTIONS_NESTED_HEADING_CLASS,
  SUBSCRIPTIONS_PANEL_CLASS,
  SUBSCRIPTIONS_SECTION_HEADING_CLASS,
} from "./aboutSubscriptionsStyles";

type SubscriptionMessageKey = Extract<
  MessageKey,
  `about.subscriptions.${string}`
>;

const m = (locale: SupportedLocale, key: SubscriptionMessageKey) =>
  t(locale, key);

const LIST_CLASS =
  "tw-m-0 tw-list-inside tw-space-y-2 tw-ps-0 sm:tw-list-outside sm:tw-ps-5 tw-text-base tw-leading-7 tw-text-iron-300 marker:tw-text-iron-400 sm:tw-space-y-3";
const NESTED_LIST_CLASS =
  "tw-mt-2 tw-list-inside tw-space-y-2 tw-ps-0 sm:tw-list-outside sm:tw-ps-5 tw-text-sm tw-leading-6 tw-text-iron-400 marker:tw-text-iron-400 sm:tw-mt-3 sm:tw-space-y-3";
const GOOD_TO_KNOW = [
  "about.subscriptions.brief.know.allowlist",
  "about.subscriptions.brief.know.balance",
  "about.subscriptions.brief.know.manual",
  "about.subscriptions.brief.know.calculator",
] as const satisfies readonly SubscriptionMessageKey[];

/** Whether a subscription gets the card, by the phase it is eligible for. */
export function SubscriptionOdds({
  locale,
}: {
  readonly locale: SupportedLocale;
}) {
  return (
    <section aria-labelledby="subscription-odds-heading">
      <h2
        className={SUBSCRIPTIONS_SECTION_HEADING_CLASS}
        id="subscription-odds-heading"
      >
        {m(locale, "about.subscriptions.brief.odds.title")}
      </h2>
      <dl className="tw-m-0 tw-mt-4 tw-grid tw-gap-3 sm:tw-grid-cols-2 sm:tw-gap-4">
        <div className={`${SUBSCRIPTIONS_PANEL_CLASS} tw-p-4 sm:tw-p-5`}>
          <dt className="tw-text-sm tw-font-normal tw-leading-6 tw-text-iron-400">
            {m(locale, "about.subscriptions.brief.odds.zero")}
          </dt>
          <dd className={`${ABOUT_COMPACT_HEADING_CLASS_NAME} tw-text-green`}>
            {m(locale, "about.subscriptions.brief.odds.zeroResult")}
          </dd>
        </div>
        <div className={`${SUBSCRIPTIONS_PANEL_CLASS} tw-p-4 sm:tw-p-5`}>
          <dt className="tw-text-sm tw-font-normal tw-leading-6 tw-text-iron-400">
            {m(locale, "about.subscriptions.brief.odds.later")}
          </dt>
          <dd className={ABOUT_COMPACT_HEADING_CLASS_NAME}>
            {m(locale, "about.subscriptions.brief.odds.laterResult")}
          </dd>
          <dd className="tw-m-0 tw-mt-1 tw-text-sm tw-leading-6 tw-text-iron-300">
            {m(locale, "about.subscriptions.brief.odds.laterNote")}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function SubscriptionGoodToKnow({
  locale,
}: {
  readonly locale: SupportedLocale;
}) {
  return (
    <section aria-labelledby="subscription-know-heading">
      <h2
        className={SUBSCRIPTIONS_SECTION_HEADING_CLASS}
        id="subscription-know-heading"
      >
        {m(locale, "about.subscriptions.brief.know.title")}
      </h2>
      <ul className={`${LIST_CLASS} tw-mt-4`}>
        {GOOD_TO_KNOW.map((key) => (
          <li key={key}>{m(locale, key)}</li>
        ))}
      </ul>
      <div className="tw-mt-6">
        <Delegation locale={locale} />
      </div>
    </section>
  );
}

function Delegation({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <details className={`${SUBSCRIPTIONS_PANEL_CLASS} tw-group tw-min-w-0`}>
      <summary className="tw-flex tw-min-h-12 tw-cursor-pointer tw-list-none tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-rounded-xl tw-bg-iron-900/45 tw-px-1 tw-py-3 tw-text-iron-100 tw-transition-colors group-open:tw-rounded-b-none hover:tw-text-iron-50 focus:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-inset focus-visible:tw-ring-[#00f0ff]/50 sm:tw-flex-nowrap sm:tw-gap-4 sm:tw-px-6 [&::-webkit-details-marker]:tw-hidden">
        <h3
          className={`${SUBSCRIPTIONS_NESTED_HEADING_CLASS} tw-min-w-0`}
          id="subscription-delegation-heading"
        >
          {m(locale, "about.subscriptions.reference.delegation.title")}
        </h3>
        <FontAwesomeIcon
          aria-hidden="true"
          className="tw-shrink-0 tw-text-sm tw-text-iron-500 tw-transition-transform tw-duration-300 group-open:-tw-rotate-180 motion-reduce:tw-transition-none"
          icon={faChevronDown}
        />
      </summary>
      <div className="tw-rounded-b-xl tw-border-0 tw-border-t tw-border-solid tw-border-iron-800/50 tw-bg-iron-950/70 tw-px-1 tw-py-4 sm:tw-p-6">
        <ul className={LIST_CLASS}>
          <li>{m(locale, "about.subscriptions.reference.delegation.intro")}</li>
          <li>
            {m(locale, "about.subscriptions.reference.delegation.noDelegation")}
          </li>
          <li>
            {m(
              locale,
              "about.subscriptions.reference.delegation.noConsolidation"
            )}
          </li>
          <li>
            {m(locale, "about.subscriptions.reference.delegation.order")}
            <ol className={`${NESTED_LIST_CLASS} tw-list-decimal`}>
              <li>
                {m(
                  locale,
                  "about.subscriptions.reference.delegation.orderMemesAirdrop"
                )}
              </li>
              <li>
                {m(
                  locale,
                  "about.subscriptions.reference.delegation.orderMemesAll"
                )}
              </li>
              <li>
                {m(
                  locale,
                  "about.subscriptions.reference.delegation.orderAnyAirdrop"
                )}
              </li>
              <li>
                {m(
                  locale,
                  "about.subscriptions.reference.delegation.orderAnyAll"
                )}
              </li>
            </ol>
          </li>
          <li>
            {m(locale, "about.subscriptions.reference.delegation.tapIntro")}
            <ul className={NESTED_LIST_CLASS}>
              <li>
                {m(locale, "about.subscriptions.reference.delegation.tapSend")}
              </li>
              <li>
                {m(
                  locale,
                  "about.subscriptions.reference.delegation.tapAirdrop"
                )}
              </li>
            </ul>
          </li>
          <li>
            {m(
              locale,
              "about.subscriptions.reference.delegation.singleAddress"
            )}
          </li>
        </ul>
      </div>
    </details>
  );
}
