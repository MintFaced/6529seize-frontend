"use client";

import {
  CircleStackIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import type { ReactNode } from "react";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import { FootprintFigure } from "../pathways/FootprintFigure";

const PROMISES = [
  { key: "home.enterprise.data", Icon: CircleStackIcon },
  { key: "home.enterprise.intelligence", Icon: ShieldCheckIcon },
  { key: "home.enterprise.geography", Icon: GlobeAltIcon },
] as const;

function HeadlineText({ text }: Readonly<{ text: string }>) {
  // Move hyphenated words such as "peer-to-peer" to the next line whole.
  // They still wrap at their hyphens when one is wider than the headline.
  return text.split(/(\s+)/u).map<ReactNode>((part, position) =>
    part.includes("-") ? (
      <span key={`${position}:${part}`} className="tw-inline-block">
        {part}
      </span>
    ) : (
      part
    )
  );
}

export default function HeroHeader({
  children,
}: {
  readonly children?: ReactNode;
}) {
  const locale = useBrowserLocale();
  return (
    <section
      data-home-section="Introduction"
      className="tw-relative tw-px-4 tw-pb-10 tw-pt-8 tw-text-left md:tw-px-6 md:tw-pb-14 md:tw-pt-12 lg:tw-px-8"
    >
      <Link
        data-home-action="Open network health"
        href="/network/health"
        aria-label={t(locale, "home.hero.healthLabel")}
        title={t(locale, "home.hero.healthTitle")}
        className="tw-bg-red/8 desktop-hover:hover:tw-bg-red/18 tw-fixed tw-right-4 tw-top-4 tw-z-40 tw-hidden tw-h-10 tw-w-10 tw-items-center tw-justify-center tw-rounded-full tw-border tw-border-solid tw-border-red/35 tw-text-red/85 tw-no-underline tw-shadow-[0_0_12px_rgba(249,112,102,0.16)] tw-backdrop-blur-sm tw-transition-colors tw-duration-200 tw-ease-out focus-visible:tw-border-red/55 focus-visible:tw-text-red focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 active:tw-bg-red/20 desktop-hover:hover:tw-border-red/55 desktop-hover:hover:tw-text-red motion-reduce:tw-transition-none md:tw-right-6 md:tw-top-5 md:tw-inline-flex [.capacitor-native_&]:tw-hidden"
      >
        <span className="tw-relative tw-inline-flex tw-items-center tw-justify-center">
          <HeartIcon className="tw-relative tw-size-4" aria-hidden />
        </span>
      </Link>
      <div className="tw-mx-auto tw-grid tw-max-w-[1200px] tw-items-center tw-gap-8 lg:tw-grid-cols-[1.05fr_1fr] lg:tw-gap-10">
        <div className="tw-min-w-0 tw-@container">
          <p className="tw-m-0 tw-text-xs tw-font-medium tw-leading-4 tw-tracking-[0.2em] tw-text-iron-400">
            6529
          </p>
          <h1 className="tw-mb-0 tw-mt-4 tw-text-[clamp(2rem,9cqw,3.25rem)] tw-font-semibold tw-leading-[1.06] tw-tracking-[-0.05em] tw-text-iron-50">
            <HeadlineText text={t(locale, "home.enterprise.title")} />
          </h1>
          <ul className="tw-m-0 tw-mt-6 tw-flex tw-list-none tw-flex-col tw-gap-3 tw-p-0">
            {PROMISES.map(({ key, Icon }) => (
              <li
                key={key}
                className="tw-flex tw-items-start tw-gap-3 tw-text-base tw-leading-6 tw-text-iron-300"
              >
                <Icon
                  aria-hidden="true"
                  className="tw-mt-0.5 tw-size-5 tw-shrink-0 tw-text-primary-300"
                />
                <span className="tw-min-w-0">{t(locale, key)}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/validator/guide"
            data-home-action="Open network status"
            className="tw-mt-5 tw-inline-flex tw-min-h-8 tw-items-center tw-gap-2 tw-rounded-full tw-border tw-border-solid tw-border-orange-500/30 tw-bg-orange-500/10 tw-px-3 tw-py-1 tw-text-xs tw-font-medium tw-text-orange-400 tw-no-underline focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 desktop-hover:hover:tw-border-orange-500/60"
          >
            <span
              aria-hidden="true"
              className="tw-size-1.5 tw-rounded-full tw-bg-orange-400"
            />
            {t(locale, "home.enterprise.status")}
          </Link>
          {children}
        </div>
        <FootprintFigure />
      </div>
    </section>
  );
}
