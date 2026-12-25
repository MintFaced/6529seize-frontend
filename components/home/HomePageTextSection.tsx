"use client";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import { HOME_SECTION_TITLE_CLASSES } from "./homeInteractionStyles";
import { TrustTickets } from "./pathways/TrustTickets";

export default function HomePageTextSection() {
  const locale = useBrowserLocale();
  return (
    <section
      aria-labelledby="home-trust-heading"
      data-home-section="About 6529"
      className="tw-px-4 tw-pt-14 md:tw-px-6 md:tw-pt-20 lg:tw-px-8"
    >
      <div className="tw-mx-auto tw-grid tw-max-w-[1200px] tw-items-center tw-gap-8 lg:tw-grid-cols-[0.8fr_1.4fr] lg:tw-gap-14">
        <div>
          <h2 id="home-trust-heading" className={HOME_SECTION_TITLE_CLASSES}>
            {t(locale, "home.trust.title")}
          </h2>
          <p className="tw-mb-0 tw-mt-4 tw-text-pretty tw-text-base tw-leading-relaxed tw-text-iron-300 md:tw-text-lg">
            {t(locale, "home.trust.body")}
          </p>
        </div>
        <TrustTickets />
      </div>
    </section>
  );
}
