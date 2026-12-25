"use client";
import "@/i18n/namespaces/join-pathways";

import { CpuChipIcon, PauseCircleIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { FootprintFigure } from "@/components/home/pathways/FootprintFigure";
import { TrustTickets } from "@/components/home/pathways/TrustTickets";
import Button from "@/components/utils/button/Button";
import ButtonLink from "@/components/utils/button/ButtonLink";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { formatInteger } from "@/i18n/format";
import type { SupportedLocale } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import { GuidedOnboardingForm } from "./GuidedOnboardingForm";
import { PathwayShell, StepProgress } from "./PathwayShell";

const SPENT = 1200;
const LIMIT = 5000;

function AgentFigure({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <div className="tw-mx-auto tw-max-w-md tw-rounded-2xl tw-bg-iron-900/70 tw-p-6">
      <p className="tw-m-0 tw-flex tw-items-center tw-gap-3 tw-text-lg tw-font-semibold tw-text-iron-50">
        <span
          aria-hidden="true"
          className="tw-flex tw-size-11 tw-items-center tw-justify-center tw-rounded-full tw-bg-primary-300 tw-text-iron-950"
        >
          <CpuChipIcon className="tw-size-6" />
        </span>
        {t(locale, "pathways.executive.l3.agent")}
      </p>
      <dl className="tw-m-0 tw-mt-5 tw-text-sm">
        <div className="tw-flex tw-justify-between tw-gap-4">
          <dt className="tw-font-normal tw-text-iron-400">
            {t(locale, "pathways.executive.l3.charter")}
          </dt>
          <dd className="tw-m-0 tw-font-semibold tw-text-iron-50">
            {t(locale, "pathways.executive.l3.charterValue")}
          </dd>
        </div>
        <div className="tw-mt-4 tw-flex tw-justify-between tw-gap-4">
          <dt className="tw-font-normal tw-text-iron-400">
            {t(locale, "pathways.executive.l3.limit")}
          </dt>
          <dd className="tw-m-0 tw-font-semibold tw-tabular-nums tw-text-iron-50">
            {t(locale, "pathways.executive.l3.limitValue", {
              spent: formatInteger(locale, SPENT),
              limit: formatInteger(locale, LIMIT),
            })}
          </dd>
        </div>
      </dl>
      <div
        aria-hidden="true"
        className="tw-mt-2 tw-h-3 tw-overflow-hidden tw-rounded-full tw-bg-iron-800"
      >
        <div
          className="tw-h-full tw-bg-primary-300"
          style={{ width: `${(SPENT / LIMIT) * 100}%` }}
        />
      </div>
      <p className="tw-mb-0 tw-mt-5 tw-flex tw-items-center tw-gap-2 tw-text-sm tw-text-red">
        <PauseCircleIcon aria-hidden="true" className="tw-size-5" />
        {t(locale, "pathways.executive.l3.freeze")}
      </p>
    </div>
  );
}

const PEOPLE = 24;
const AGREE = 17;

function AgreementFigure({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <figure className="tw-m-0">
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="tw-mx-auto tw-block tw-w-full tw-max-w-[280px]"
      >
        {Array.from({ length: PEOPLE }, (_, person) => {
          const angle = (person / PEOPLE) * Math.PI * 2 - Math.PI / 2;
          const x = Number((100 + Math.cos(angle) * 78).toFixed(2));
          const y = Number((100 + Math.sin(angle) * 78).toFixed(2));
          const fill =
            person < AGREE ? "tw-fill-primary-300" : "tw-fill-iron-700";
          return (
            <g key={person} className={fill}>
              <circle cx={x} cy={y - 4} r="4" />
              <path d={`M${x - 7} ${y + 9}a7 7.5 0 0 1 14 0z`} />
            </g>
          );
        })}
        <path
          d="M80 101l14 14 28-31"
          fill="none"
          className="tw-stroke-primary-300"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <figcaption className="tw-mt-3 tw-text-center tw-text-sm tw-font-semibold tw-text-iron-100">
        {t(locale, "pathways.executive.l4.figure")}
      </figcaption>
    </figure>
  );
}

function TodayFigure({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <ol className="tw-m-0 tw-grid tw-list-none tw-gap-3 tw-p-0 sm:tw-grid-cols-3">
      {(["now", "next", "later"] as const).map((stage) => (
        <li
          key={stage}
          className={`tw-rounded-2xl tw-p-5 ${stage === "now" ? "tw-bg-primary-300 tw-text-iron-950" : "tw-bg-iron-900/70 tw-text-iron-200"}`}
        >
          <span className="tw-block tw-text-lg tw-font-semibold">
            {t(locale, `pathways.executive.l5.${stage}`)}
          </span>
          <span className="tw-mt-1 tw-block tw-text-sm tw-leading-6">
            {t(locale, `pathways.executive.l5.${stage}Body`)}
          </span>
        </li>
      ))}
    </ol>
  );
}

const LESSONS = ["l1", "l2", "l3", "l4", "l5"] as const;
const FIGURES: Readonly<
  Record<(typeof LESSONS)[number], (locale: SupportedLocale) => ReactNode>
> = {
  l1: () => <FootprintFigure />,
  l2: () => <TrustTickets />,
  l3: (locale) => <AgentFigure locale={locale} />,
  l4: (locale) => <AgreementFigure locale={locale} />,
  l5: (locale) => <TodayFigure locale={locale} />,
};

export function ExecutivePathway() {
  const locale = useBrowserLocale();
  const [step, setStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const lesson = LESSONS[step] ?? "l1";
  const isLast = step === LESSONS.length - 1;

  useEffect(() => {
    if (hasMoved.current) headingRef.current?.focus();
  }, [step]);
  const goTo = (next: number) => {
    hasMoved.current = true;
    setStep(next);
  };

  return (
    <PathwayShell persona="executive">
      <div className="tw-flex tw-items-center tw-gap-4">
        <StepProgress current={step} total={LESSONS.length} />
        <span className="tw-text-sm tw-tabular-nums tw-text-iron-400">
          {t(locale, "pathways.step", {
            current: formatInteger(locale, step + 1),
            total: formatInteger(locale, LESSONS.length),
          })}
        </span>
      </div>
      <div className="tw-mt-6 tw-grid tw-items-center tw-gap-6 lg:tw-min-h-[360px] lg:tw-grid-cols-[1fr_1.35fr] lg:tw-gap-10">
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="tw-m-0 tw-text-2xl tw-font-semibold tw-tracking-[-0.03em] tw-text-iron-50 focus:tw-outline-none md:tw-text-4xl"
          >
            {t(locale, `pathways.executive.${lesson}.title`)}
          </h2>
          <p className="tw-mb-0 tw-mt-3 tw-text-base tw-leading-7 tw-text-iron-300 md:tw-text-lg">
            {t(locale, `pathways.executive.${lesson}.body`)}
          </p>
        </div>
        <div className="tw-min-w-0">{FIGURES[lesson](locale)}</div>
      </div>
      <div className="tw-mt-6 tw-flex tw-flex-wrap tw-gap-3">
        {step > 0 && (
          <Button variant="secondary" size="lg" onClick={() => goTo(step - 1)}>
            {t(locale, "pathways.previous")}
          </Button>
        )}
        {isLast ? (
          <ButtonLink size="lg" variant="secondary" href="/join-6529/cio">
            {t(locale, "pathways.executive.ask")}
          </ButtonLink>
        ) : (
          <Button size="lg" onClick={() => goTo(step + 1)}>
            {t(locale, "pathways.next")}
          </Button>
        )}
      </div>
      <div className="tw-mt-10">
        <GuidedOnboardingForm path="executive" />
      </div>
    </PathwayShell>
  );
}
