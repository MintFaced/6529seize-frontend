"use client";

import { ArrowRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { useNftPurchasingVisibility } from "@/hooks/useNftPurchasingVisibility";
import { t, type MessageKey } from "@/i18n/messages";
import {
  HOME_ACTION_ARROW_CLASSES,
  HOME_SECTION_TITLE_CLASSES,
} from "../homeInteractionStyles";
import { PERSONA_ACCENT, PersonaArt, type PersonaId } from "./PersonaArt";

export const HOME_PATHS_ID = "paths";

const PATHS: readonly {
  readonly id: PersonaId;
  readonly href: string;
  readonly tracking: string;
  readonly steps: readonly MessageKey[];
}[] = [
  {
    id: "crypto",
    href: "/join-6529/crypto",
    tracking: "Open crypto path",
    steps: [
      "home.paths.crypto.step1",
      "home.paths.crypto.step2",
      "home.paths.crypto.step3",
    ],
  },
  {
    id: "cio",
    href: "/join-6529/cio",
    tracking: "Open CIO path",
    steps: [
      "home.paths.cio.step1",
      "home.paths.cio.step2",
      "home.paths.cio.step3",
    ],
  },
  {
    id: "executive",
    href: "/join-6529/executive",
    tracking: "Open executive path",
    steps: [
      "home.paths.executive.step1",
      "home.paths.executive.step2",
      "home.paths.executive.step3",
    ],
  },
];

export default function HomePathways() {
  const locale = useBrowserLocale();
  const { hideNftPurchasing } = useNftPurchasingVisibility();

  return (
    <section
      id={HOME_PATHS_ID}
      aria-labelledby="home-paths-heading"
      data-home-section="Paths"
      className="tw-scroll-mt-6 tw-px-4 md:tw-px-6 lg:tw-px-8"
    >
      <div className="tw-mx-auto tw-max-w-[1200px]">
        <h2 id="home-paths-heading" className={HOME_SECTION_TITLE_CLASSES}>
          {t(locale, "home.paths.title")}
        </h2>
        <ul className="tw-m-0 tw-mt-6 tw-grid tw-list-none tw-gap-4 tw-p-0 md:tw-grid-cols-3 lg:tw-gap-5">
          {PATHS.map(({ id, href, tracking, steps }) => {
            const actionKey: MessageKey =
              id === "crypto" && hideNftPurchasing
                ? "home.paths.crypto.browseAction"
                : `home.paths.${id}.action`;
            return (
              <li key={id} className="tw-min-w-0">
                <Link
                  href={href}
                  data-home-action={tracking}
                  className="tw-group/action tw-flex tw-h-full tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-white/[0.08] tw-bg-iron-950 tw-text-iron-100 tw-no-underline tw-transition-colors tw-duration-200 focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 desktop-hover:hover:tw-border-white/25 desktop-hover:hover:tw-text-white motion-reduce:tw-transition-none max-md:tw-flex-row md:tw-flex-col"
                >
                  <PersonaArt
                    persona={id}
                    className="tw-block tw-shrink-0 max-md:tw-w-[36%] md:tw-h-[190px] md:tw-w-full"
                  />
                  <span className="tw-flex tw-min-w-0 tw-flex-1 tw-flex-col tw-p-4 lg:tw-p-5">
                    <span
                      className="tw-text-xs tw-font-medium"
                      style={{ color: PERSONA_ACCENT[id] }}
                    >
                      {t(locale, `home.paths.${id}.tag`)}
                    </span>
                    <span className="tw-mt-1 tw-text-xl tw-font-semibold tw-leading-tight tw-tracking-[-0.03em] lg:tw-text-2xl">
                      {t(locale, `home.paths.${id}.title`)}
                    </span>
                    <span className="tw-mt-4 tw-flex tw-items-start max-md:tw-hidden">
                      {steps.map((step, index) => (
                        <span
                          key={step}
                          className="tw-relative tw-flex tw-min-w-0 tw-flex-1 tw-flex-col tw-gap-2 tw-text-xs tw-text-iron-400"
                        >
                          <span
                            aria-hidden="true"
                            className="tw-size-2.5 tw-rounded-full"
                            style={{ backgroundColor: PERSONA_ACCENT[id] }}
                          />
                          {index < steps.length - 1 && (
                            <span
                              aria-hidden="true"
                              className="tw-absolute tw-end-1 tw-start-4 tw-top-[5px] tw-h-px tw-bg-iron-700"
                            />
                          )}
                          {t(locale, step)}
                        </span>
                      ))}
                    </span>
                    <span className="tw-mt-auto tw-flex tw-items-center tw-gap-2 tw-pt-4 tw-text-sm tw-font-semibold">
                      {t(locale, actionKey)}
                      <ArrowRightIcon
                        aria-hidden="true"
                        className={`${HOME_ACTION_ARROW_CLASSES} rtl:tw-rotate-180`}
                      />
                    </span>
                    <span className="tw-mt-1 tw-text-xs tw-text-iron-500">
                      {t(locale, `home.paths.${id}.time`)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
