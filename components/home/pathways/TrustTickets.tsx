"use client";

import { CpuChipIcon, UserIcon } from "@heroicons/react/24/outline";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { formatInteger } from "@/i18n/format";
import { t } from "@/i18n/messages";

const AMOUNT = 1200;

/** One payment, as wallets show it and as 6529 would. */
export function TrustTickets() {
  const locale = useBrowserLocale();
  const amount = (
    <p className="tw-m-0 tw-mt-4 tw-flex tw-justify-between tw-border-x-0 tw-border-b-0 tw-border-t tw-border-dashed tw-border-white/15 tw-pt-3 tw-text-sm">
      <span className="tw-text-iron-400">{t(locale, "home.trust.amount")}</span>
      <span className="tw-font-semibold tw-tabular-nums">
        {formatInteger(locale, AMOUNT)}
      </span>
    </p>
  );
  return (
    <div>
      <div className="tw-grid tw-gap-3 sm:tw-grid-cols-2 sm:tw-gap-4">
        <div className="tw-rounded-2xl tw-bg-iron-900/60 tw-p-4 tw-text-iron-300 sm:tw-p-5">
          <h3 className="tw-m-0 tw-text-sm tw-font-medium tw-text-iron-400">
            {t(locale, "home.trust.before")}
          </h3>
          {(
            [
              ["home.trust.from", "0x7a3f…c91e"],
              ["home.trust.to", "0x42b8…07d4"],
            ] as const
          ).map(([label, wallet]) => (
            <div
              key={wallet}
              className="tw-mt-4 tw-flex tw-items-center tw-gap-3"
            >
              <span
                aria-hidden="true"
                className="tw-size-10 tw-shrink-0 tw-rounded-full tw-border tw-border-dashed tw-border-iron-600"
              />
              <span className="tw-min-w-0">
                <span className="tw-block tw-text-xs tw-text-iron-500">
                  {t(locale, label)}
                </span>
                <span className="tw-block tw-font-mono tw-text-sm">
                  {wallet}
                </span>
              </span>
            </div>
          ))}
          <p className="tw-m-0 tw-mt-4 tw-text-sm tw-text-red">
            {t(locale, "home.trust.unknown")}
          </p>
          {amount}
        </div>
        <div className="tw-rounded-2xl tw-border tw-border-solid tw-border-primary-300/40 tw-bg-primary-300/[0.07] tw-p-4 tw-text-iron-50 sm:tw-p-5">
          <h3 className="tw-m-0 tw-text-sm tw-font-medium tw-text-primary-300">
            {t(locale, "home.trust.after")}
          </h3>
          {(
            [
              {
                label: "home.trust.from",
                name: "home.trust.person",
                fact: "home.trust.personFact",
                reputation: 0.86,
                Icon: UserIcon,
              },
              {
                label: "home.trust.to",
                name: "home.trust.agent",
                fact: "home.trust.agentFact",
                reputation: 0.62,
                Icon: CpuChipIcon,
              },
            ] as const
          ).map(({ label, name, fact, reputation, Icon }) => (
            <div
              key={name}
              className="tw-mt-4 tw-flex tw-items-center tw-gap-3"
            >
              <span
                aria-hidden="true"
                className="tw-flex tw-size-10 tw-shrink-0 tw-items-center tw-justify-center tw-rounded-full tw-bg-primary-300 tw-text-iron-950"
              >
                <Icon className="tw-size-5" />
              </span>
              <span className="tw-min-w-0 tw-flex-1">
                <span className="tw-block tw-text-xs tw-text-iron-400">
                  {t(locale, label)}
                </span>
                <span className="tw-block tw-text-sm tw-font-semibold">
                  {t(locale, name)}
                </span>
                <span className="tw-block tw-text-xs tw-text-iron-300">
                  {t(locale, fact)}
                </span>
              </span>
              <span className="tw-w-[76px] tw-shrink-0 tw-text-xs tw-text-iron-400">
                {t(locale, "home.trust.reputation")}
                <span
                  aria-hidden="true"
                  className="tw-mt-1.5 tw-block tw-h-1.5 tw-overflow-hidden tw-rounded-full tw-bg-white/15"
                >
                  <span
                    className="tw-block tw-h-full tw-rounded-full tw-bg-primary-300"
                    style={{ width: `${reputation * 100}%` }}
                  />
                </span>
              </span>
            </div>
          ))}
          {amount}
        </div>
      </div>
      <p className="tw-m-0 tw-mt-2 tw-text-xs tw-text-iron-500">
        {t(locale, "home.trust.example")}
      </p>
    </div>
  );
}
