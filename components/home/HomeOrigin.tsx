"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import type { ReactNode } from "react";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";

/** Where 6529 came from, with today's Meme Card folded inside. */
export default function HomeOrigin({
  children,
}: {
  readonly children: ReactNode;
}) {
  const locale = useBrowserLocale();
  return (
    <section
      aria-labelledby="home-origin-heading"
      data-home-section="Origin"
      className="tw-px-4 tw-pb-14 tw-pt-14 md:tw-px-6 md:tw-pb-20 md:tw-pt-20 lg:tw-px-8"
    >
      <details className="tw-group/origin tw-mx-auto tw-max-w-[1200px] tw-rounded-2xl tw-border tw-border-solid tw-border-white/[0.08]">
        <summary
          data-home-action="Open today's card"
          className="tw-flex tw-cursor-pointer tw-list-none tw-flex-wrap tw-items-center tw-justify-between tw-gap-x-6 tw-gap-y-3 tw-rounded-2xl tw-p-5 focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 md:tw-px-6 [&::-webkit-details-marker]:tw-hidden"
        >
          <span className="tw-min-w-0">
            <h2
              id="home-origin-heading"
              className="tw-m-0 tw-text-xl tw-font-semibold tw-tracking-[-0.03em] tw-text-iron-50"
            >
              {t(locale, "home.origin.title")}
            </h2>
            <span className="tw-mt-1 tw-block tw-text-sm tw-text-iron-400">
              {t(locale, "home.origin.body")}
            </span>
          </span>
          <span className="tw-inline-flex tw-min-h-10 tw-items-center tw-gap-2 tw-text-sm tw-font-semibold tw-text-iron-200">
            {t(locale, "home.origin.action")}
            <ChevronDownIcon
              aria-hidden="true"
              className="tw-size-4 tw-transition-transform group-open/origin:tw-rotate-180 motion-reduce:tw-transition-none"
            />
          </span>
        </summary>
        {children}
      </details>
    </section>
  );
}
