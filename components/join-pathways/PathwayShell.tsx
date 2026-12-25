"use client";
import "@/i18n/namespaces/join-pathways";

import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import type { ReactNode } from "react";

import { HOME_PATHS_ID } from "@/components/home/pathways/HomePathways";
import {
  PersonaArt,
  type PersonaId,
} from "@/components/home/pathways/PersonaArt";
import { useSetTitle } from "@/contexts/TitleContext";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";

/** One heading, one job, and a way back to the three paths. */
export function PathwayShell({
  persona,
  children,
}: {
  readonly persona: PersonaId;
  readonly children: ReactNode;
}) {
  const locale = useBrowserLocale();
  useSetTitle(t(locale, `pathways.${persona}.meta`));
  return (
    <div className="tailwind-scope tw-min-h-screen tw-bg-black tw-px-4 tw-pb-14 tw-pt-4 tw-text-iron-100 md:tw-px-6 md:tw-pt-6 lg:tw-px-8">
      <div className="tw-mx-auto tw-max-w-5xl">
        <Link
          href={`/#${HOME_PATHS_ID}`}
          className="tw-inline-flex tw-min-h-10 tw-items-center tw-gap-2 tw-rounded-sm tw-text-sm tw-text-iron-400 tw-no-underline focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 desktop-hover:hover:tw-text-white"
        >
          <ArrowLeftIcon
            aria-hidden="true"
            className="tw-size-4 rtl:tw-rotate-180"
          />
          {t(locale, "pathways.back")}
        </Link>
        <header className="tw-mt-2 tw-flex tw-items-center tw-gap-4 md:tw-gap-6">
          <PersonaArt
            persona={persona}
            className="tw-block tw-size-20 tw-shrink-0 tw-rounded-2xl md:tw-size-28"
          />
          <div className="tw-min-w-0">
            <h1 className="tw-m-0 tw-text-3xl tw-font-semibold tw-leading-tight tw-tracking-[-0.04em] tw-text-iron-50 md:tw-text-5xl">
              {t(locale, `pathways.${persona}.title`)}
            </h1>
            <p className="tw-mb-0 tw-mt-2 tw-text-base tw-text-iron-300 md:tw-text-lg">
              {t(locale, `pathways.${persona}.lede`)}
            </p>
          </div>
        </header>
        <div className="tw-mt-8">{children}</div>
      </div>
    </div>
  );
}

export function TestingNotice() {
  const locale = useBrowserLocale();
  return (
    <p className="tw-m-0 tw-rounded-lg tw-border tw-border-solid tw-border-orange-500/20 tw-bg-orange-500/10 tw-px-4 tw-py-3 tw-text-sm tw-leading-6 tw-text-orange-400">
      {t(locale, "pathways.testing")}
    </p>
  );
}

export function StepProgress({
  current,
  total,
}: {
  readonly current: number;
  readonly total: number;
}) {
  return (
    <span aria-hidden="true" className="tw-flex tw-flex-1 tw-gap-1.5">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`tw-h-1 tw-flex-1 tw-rounded-full tw-transition-colors motion-reduce:tw-transition-none ${index <= current ? "tw-bg-primary-300" : "tw-bg-iron-800"}`}
        />
      ))}
    </span>
  );
}
